// filepath: c:\Personal\My_work\cca\modules\expenditure-families.repository.mjs
import fs from 'fs';
import path from 'path';

// Returns the expenditure-families as JSON (array). Ensures file exists.
export async function get() {
    const dir = path.join(process.cwd(), 'expenditure-families');
    const file = path.join(dir, 'expenditure-families.json');

    if (!fs.existsSync(dir)) {
        await fs.promises.mkdir(dir, { recursive: true });
    }

    if (!fs.existsSync(file)) {
        await fs.promises.writeFile(file, '[]', 'utf8');
        return [];
    }

    const data = await fs.promises.readFile(file, 'utf8');
    try {
        const json = JSON.parse(data);
        return Array.isArray(json) ? json : [];
    } catch {
        return [];
    }
}

