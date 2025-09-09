// filepath: c:\Personal\My_work\cca\modules\add-families-presentation.domain.module.mjs
import fs from 'fs';
import path from 'path';
import { get as getFamilies } from './expenditure-families.repository.mjs';
import { mapFamiliesToHTML } from './mapFamiliesToHTML.mjs';

// Builds the full Families page HTML (fetch, map, template injection)
export async function getFamiliesHtml() {
  const families = await getFamilies();
  const familiesListAsHTML = mapFamiliesToHTML(families);
  const templatePath = path.join(process.cwd(), 'template-families.html');
  const template = await fs.promises.readFile(templatePath, 'utf8');
  return template.replace('{{familiesList}}', familiesListAsHTML);
}

