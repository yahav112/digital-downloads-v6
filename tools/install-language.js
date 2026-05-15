const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');

  if (html.includes('/js/language.js')) {
    console.log('כבר קיים:', filePath);
    return;
  }

  if (!html.toLowerCase().includes('</body>')) {
    console.log('דילוג, אין body:', filePath);
    return;
  }

  html = html.replace(/<\/body>/i, '<script src="/js/language.js"></script>\\n</body>');
  fs.writeFileSync(filePath, html, 'utf8');
  console.log('עודכן:', filePath);
}

function walk(dir) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
      continue;
    }

    if (item.endsWith('.html')) {
      patchHtml(full);
    }
  }
}

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public');
  process.exit(1);
}

walk(publicDir);
console.log('סיום. הפעל מחדש את השרת ורענן Ctrl+F5.');
