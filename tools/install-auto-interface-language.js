
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ את הפקודה מתוך תיקיית האתר.');
  process.exit(1);
}

if (!fs.existsSync(jsDir)) {
  fs.mkdirSync(jsDir, { recursive: true });
}

const sourceJs = path.join(__dirname, 'auto-interface-language.js');
const targetJs = path.join(jsDir, 'auto-interface-language.js');

fs.copyFileSync(sourceJs, targetJs);
console.log('הועתק:', targetJs);

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  html = html.replace(/<script src="\/js\/language\.js"><\/script>\\n<\/body>/g, '<script src="/js/language.js"></script>\n</body>');

  if (!html.includes('/js/auto-interface-language.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/auto-interface-language.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/auto-interface-language.js"></script>\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('עודכן:', filePath);
  } else {
    console.log('כבר תקין:', filePath);
  }
}

function walk(dir) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith('.html')) patchHtml(full);
  }
}

walk(publicDir);

console.log('\nסיום.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז בדפדפן Ctrl + F5');
