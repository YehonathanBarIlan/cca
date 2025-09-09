// filepath: c:\Personal\My_work\cca\modules\families.domain.module.mjs
import fs from 'fs';
import path from 'path';

// Builds the families page HTML by injecting the provided list HTML into the template
export async function getFamiliesHtml(familiesListAsHTML) {
  const templatePath = path.join(process.cwd(), 'template-families.html');
  const template = await fs.promises.readFile(templatePath, 'utf8');
  return template.replace('{{familiesList}}', familiesListAsHTML || '');
}

