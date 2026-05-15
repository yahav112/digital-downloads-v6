const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');

if (!fs.existsSync(publicDir)) {
  console.log('public folder not found');
  process.exit(1);
}

const removeWords = ['וח', 'n\\\\'];

function cleanFile(file) {
  let txt = fs.readFileSync(file, 'utf8');
  const original = txt;

  removeWords.forEach(w => {
    txt = txt.split(w).join('');
  });

  txt = txt.replace(/position\s*:\s*fixed\s*;/gi, 'position: relative;');

  if (txt !== original) {
    fs.writeFileSync(file, txt, 'utf8');
    console.log('fixed:', file);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
    } else if (
      item.endsWith('.html') ||
      item.endsWith('.css') ||
      item.endsWith('.js')
    ) {
      cleanFile(full);
    }
  });
}

walk(publicDir);

console.log('DONE');
