const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public');
  process.exit(1);
}

const langScript = '<script src="/js/auto-interface-language.js"></script>';

function patchFile(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/auto-interface-language.js')) {
    if (html.match(/<\/body>/i)) {
      html = html.replace(/<\/body>/i, langScript + '\\n</body>');
    } else {
      html += '\\n' + langScript + '\\n';
    }
  }

  if (!html.includes('language-switcher-anchor')) {
    const switcher = '\\n<div id="language-switcher-anchor"></div>\\n';

    if (html.match(/<body[^>]*>/i)) {
      html = html.replace(/<body[^>]*>/i, match => match + switcher);
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('תוקן:', filePath);
  }
}

function walk(dir) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
    } else if (item.toLowerCase().endsWith('.html')) {
      patchFile(full);
    }
  }
}

walk(publicDir);

console.log('');
console.log('סיום.');
console.log('Ctrl + C');
console.log('npm start');
console.log('Ctrl + F5');
