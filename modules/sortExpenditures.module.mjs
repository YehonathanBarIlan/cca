export function sortExpenditures(expenditures) {
    const parseAmount = val => {
        if (!val) return -1;
        const num = Number(String(val).replace(/[^\d.\-]/g, ''));
        return isNaN(num) ? -1 : num;
    };
    return expenditures.slice().sort((a, b) => parseAmount(b.amount) - parseAmount(a.amount));
}

