import fs from 'fs';
import path from 'path';
import { get as getExpenditures } from './expenditures.repository.mjs';

export async function getFamiliesListHtml(outputFolder) {
    const familiesPath = path.join(process.cwd(), 'expenditure-families', 'expenditure-families.json');
    const templatePath = path.join(process.cwd(), 'template-families-list.html');
    const expenditures = await getExpenditures(outputFolder);
    const families = JSON.parse(await fs.promises.readFile(familiesPath, 'utf8'));
    const template = await fs.promises.readFile(templatePath, 'utf8');

    // Helper to parse and sum amounts
    const parseAmount = val => {
        if (!val) return 0;
        const num = Number(String(val).replace(/[^\d.\-]/g, ''));
        return isNaN(num) ? 0 : num;
    };

    // Group expenditures by merchant
    const merchantTotals = {};
    expenditures.forEach(e => {
        const merchant = e.merchant || 'שונות';
        merchantTotals[merchant] = (merchantTotals[merchant] || 0) + parseAmount(e.amount);
    });

    // Map families to their members and sum
    const familiesWithTotals = families.map(fam => {
        const members = fam['family-members'] || [];
        const memberDetails = members.map(m => ({
            merchant: m,
            total: Math.round(merchantTotals[m] || 0)
        })).filter(md => md.total > 0);
        const familyTotal = memberDetails.reduce((sum, md) => sum + md.total, 0);
        return {
            name: fam['family-name'],
            total: familyTotal,
            members: memberDetails
        };
    });

    // Merchants not in any family
    const allFamilyMembers = families.flatMap(f => f['family-members'] || []);
    const miscMerchants = Object.keys(merchantTotals)
        .filter(m => !allFamilyMembers.includes(m))
        .map(m => ({ merchant: m, total: Math.round(merchantTotals[m]) }))
        .filter(md => md.total > 0);

    // Sort families by total descending
    familiesWithTotals.sort((a, b) => b.total - a.total);
    // Sort misc by total descending
    miscMerchants.sort((a, b) => b.total - a.total);

    // Build HTML for families
    const familiesHtml = familiesWithTotals.map(fam => `
        <div class="family-container">
            <div class="family-header">
                <span>${fam.name}</span>
                <span>₪${fam.total}</span>
            </div>
            <div class="family-members active">
                ${fam.members.map(md => `<div class="member-row"><span>${md.merchant}</span><span>₪${md.total}</span></div>`).join('')}
            </div>
        </div>
    `).join('');

    // Build HTML for misc
    const miscHtml = miscMerchants.map(md => `<div class="member-row"><span>${md.merchant}</span><span>₪${md.total}</span></div>`).join('');

    // Inject into template
    return template
        .replace('<div id="families-list"></div>', `<div id="families-list">${familiesHtml}</div>`)
        .replace('<div id="misc-list"></div>', `<div id="misc-list">${miscHtml}</div>`);
}
