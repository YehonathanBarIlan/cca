import { get as getExpenditures } from './expenditures.repository.mjs';
import { getTemplate } from './get-template.module.mjs';
import { sortExpenditures } from './sortExpenditures.module.mjs';
import { mapExpendituresToHTML } from './mapExpendituresToHTML.mjs';
import { groupExpendituresByMerchant } from './groupByMerchant.mjs';
import { roundAmounts } from './roundAmounts.module.mjs';
import fs from 'fs';
import path from 'path';

export async function mapToFamiliesHtml(outputFolder) {
    const expenditures = await getExpenditures(outputFolder);
    const expendituresGroupedByMerchant = groupExpendituresByMerchant(expenditures);
    const expendituresSorted = sortExpenditures(expendituresGroupedByMerchant);
    const expendituresRounded = roundAmounts(expendituresSorted);

    // Read families
    const familiesPath = path.join(process.cwd(), 'expenditure-families', 'expenditure-families.json');
    const familiesData = await fs.promises.readFile(familiesPath, 'utf8');
    const families = JSON.parse(familiesData);

    // Build dropdown for each expenditure
    const familiesOptions = families.map(f => `<option value="${f['family-name']}">${f['family-name']}</option>`).join('');
    const expendituresHtml = expendituresRounded.map(e =>
        `<div class="expenditure select-family-container">
            <span class="merchant">${e.merchant}</span>
            <span class="amount">₪${e.amount}</span>
            <select class="family-dropdown">
                <option value="">בחר משפחה</option>
                ${familiesOptions}
            </select>
        </div>`
    ).join('\n');

    // Use a different template for mapping to families
    const templatePath = path.join(process.cwd(), 'template-map-to-families.html');
    let template;
    try {
        template = await fs.promises.readFile(templatePath, 'utf8');
    } catch {
        // fallback template if not found
        template = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Map Expenditures to Families</title><style>body{font-family:Arial,sans-serif;margin:2em;}#expenditures-placeholder{max-width:350px;margin:0 auto;}h1{text-align:center;}.expenditure{border-bottom:1px solid #ccc;padding:0.5em 0;}.amount{float:right;color:#007bff;}.family-dropdown{margin-left:1em;}</style></head><body><h1>מיפוי הוצאות למשפחות</h1><div id="expenditures-placeholder">{{EXPENDITURES}}</div></body></html>`;
    }
    return template.replace('{{EXPENDITURES}}', expendituresHtml);
}

