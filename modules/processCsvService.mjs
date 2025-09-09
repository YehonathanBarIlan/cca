import path from 'path';
import csvParser from 'csv-parser';
import { listCsvFiles, ensureFolderExists, createReadStream } from './fileService.mjs';
import fs from 'fs';

/**
 * Processes the first CSV file found in inputFolder and saves the result to outputFolder/output.csv
 * @param {string} inputFolder - The folder to search for CSV files.
 * @param {string} outputFolder - The folder to save the processed output.
 * @returns {Promise<{outputFilePath: string, extractedRows: any[]}>}
 */
export async function processCsv(inputFolder, outputFolder) {
    const files = listCsvFiles(inputFolder);
    if (files.length === 0) {
        throw new Error('No CSV files found in input folder.');
    }

    const outputFilePath = path.join(outputFolder, 'output.csv');
    ensureFolderExists(outputFolder);

    const extractedRows = [];
    const customHeaders = [
        'date',
        'merchant',
        'amount',
        'charge_amount',
        'transaction_type',
        'category',
        'notes'
    ];

    // Helper to process a single file and return its rows
    function processSingleFile(filePath) {
        return new Promise((resolve, reject) => {
            const rows = [];
            const readStream = createReadStream(filePath, { encoding: 'utf8' });
            readStream
                .pipe(csvParser({ bom: true, skipLines: 8, headers: customHeaders }))
                .on('data', (row) => {
                    rows.push(row);
                })
                .on('end', () => {
                    resolve(rows);
                })
                .on('error', (err) => {
                    reject(err);
                });
        });
    }

    // Process all files and combine results
    return Promise.all(
        files.map(file => processSingleFile(path.join(inputFolder, file)))
    ).then(allRows => {
        allRows.forEach(rows => extractedRows.push(...rows));
        const headerLine = customHeaders.join(',') + '\n';
        const csvLines = extractedRows.map(row => customHeaders.map(h => row[h]).join(','));
        fs.writeFileSync(outputFilePath, headerLine + csvLines.join('\n'), 'utf8');
        return { outputFilePath, extractedRows };
    });
}

