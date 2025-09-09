import fs from 'fs';
import path from 'path';

export function listCsvFiles(folderPath) {
    return fs.readdirSync(folderPath).filter(f => f.endsWith('.csv'));
}

export function ensureFolderExists(folderPath) {
    if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
    }
}

export function createReadStream(filePath, options = { encoding: 'utf8' }) {
    return fs.createReadStream(filePath, options);
}

