const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');

const linkBlock = `
<!-- קישור ציבורי לדיווח בעל זכויות / חברה -->
<style>
.rights-report-public-link{
  position:fixed;
  left:18px;
  bottom:18px;
  z-index:99999;
  background:#0ea5e9;
  color:#00111a!important;
  padding:12px 16px;
  border-radius:14px;
  font-family:Arial,sans-serif;
  font-weight:bold;
  text-decoration:none;
  box-shadow:0 8px 25px rgba(0,0,0,.35);
}
.rights-report-public-link:hover{background:#22d3ee}
</style>
<a class="rights-report-public-link" href="/rights-holder-report" target="_blank">
  דיווח בעל זכויות / חברה
</a>
<!-- סוף קישור ציבורי לדיווח בעל זכויות / חברה -->
`;

function patchFile(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');

  if (html.includes('rights-report-public-link')) {
    console.log('כבר קיים:', filePath);
    return;
  }

  if (!html.toLowerCase().includes('</body>')) {
    console.log('דילוג, אין body:', filePath);
    return;
  }

  html = html.replace(/<\/body>/i, linkBlock + '\n</body>');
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

    if (!item.endsWith('.html')) continue;

    if (item === 'admin.html') continue;
    if (item === 'rights-holder-report.html') continue;

    patchFile(full);
  }
}

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public');
  process.exit(1);
}

walk(publicDir);
console.log('סיום. עכשיו הפעל מחדש את השרת ורענן Ctrl+F5.');
