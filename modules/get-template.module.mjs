import path from 'path';

export async function getTemplate() {
    const fs = await import('fs');
    const templatePath = path.join(process.cwd(), 'template.html');
    return await fs.promises.readFile(templatePath, 'utf8');
}

