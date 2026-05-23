const fs = require('fs');
const path = require('path');

const apiBase = process.env.API_BASE || '/api';
const contents = `window.APP_CONFIG = {
  API_BASE: '${apiBase.replace(/'/g, "\\'")}',
};\n`;

const targetPath = path.join(__dirname, '..', 'public', 'config.js');
fs.writeFileSync(targetPath, contents, 'utf8');
console.log(`Generated config.js with API_BASE=${apiBase}`);
