/**
 * Filters and transforms extracted CSV rows for output.
 * @param {Array} rows - The extracted rows from the CSV file.
 * @returns {Array} The filtered and transformed rows.
 */
export function filterRows(rows) {
    return rows.map(row => ({
        date: row.date,
        merchant: row.merchant,
        amount: row.amount ? row.amount.replace(/[₪\s]/g, '') : row.amount,
    }));
}

