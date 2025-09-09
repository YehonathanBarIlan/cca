import path from 'path';

export async function get(outputFolder) {
    const fs = await import('fs');
    const outputPath = path.join(outputFolder, 'output.json');
    const data = await fs.promises.readFile(outputPath, 'utf8');
    return JSON.parse(data);
}

