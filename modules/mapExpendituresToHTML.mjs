export function mapExpendituresToHTML(expenditures) {
    return expenditures.map((line, idx) =>
        `<div class="expenditure${idx % 2 === 1 ? ' alt' : ''}">
            <span class="amount">${line.amount}</span>
            <span class="merchant">${line.merchant}</span>
        </div>`
    ).join('\n');
}