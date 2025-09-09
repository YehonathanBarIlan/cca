// filepath: c:\Personal\My_work\cca\modules\mapFamiliesToHTML.mjs

export function mapFamiliesToHTML(families = []) {
  return (families || [])
    .map(f => `<li><strong>${f['family-name']}</strong> (${Array.isArray(f['family-members']) ? f['family-members'].length : 0} members)</li>`)
    .join('\n');
}

