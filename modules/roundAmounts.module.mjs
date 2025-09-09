export function roundAmounts(expenditures) {
    expenditures.forEach(e => {
        if (e.amount !== undefined && e.amount !== null) {
            e.amount = Math.round(Number(e.amount));
        }
    });
    return expenditures;
}

