export function groupExpendituresByMerchant(expenditures) {
    const grouped = expenditures.reduce((acc, curr) => {
        const merchant = curr.merchant || 'Unknown';
        const amount = Number(String(curr.amount).replace(/[^\d.\-]/g, ''));
        if (!acc[merchant]) {
            acc[merchant] = 0;
        }
        acc[merchant] += isNaN(amount) ? 0 : amount;
        return acc;
    }, {});
    return Object.entries(grouped).map(([merchant, totalAmount]) => ({
        merchant,
        amount: totalAmount
    }));
}

