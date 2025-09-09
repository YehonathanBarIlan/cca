import path from 'path';
import fs from 'fs';
import { processCsv } from './processCsvService.mjs';
import { filterRows } from './filterRows.mjs';

/**
 * Processes the input folder, filters the extracted rows, and writes output.json.
 * @param {string} inputFolder - The folder containing input CSV files.
 * @param {string} outputFolder - The folder to write output files to.
 * @returns {Promise<void>}
 */
export async function processInputFolder(inputFolder, outputFolder) {
    const result = await processCsv(inputFolder, outputFolder);
    const filteredRows = filterRows(result.extractedRows);
    await fs.promises.writeFile(
        path.join(outputFolder, 'output.json'),
        JSON.stringify(filteredRows, null, 2),
        'utf8'
    );
}

