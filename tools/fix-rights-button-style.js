const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

const cssFix = `
<style id="rights-report-button-style-fix">
.rights-report-public-link,
a[href="/rights-holder-report"] {
  position: fixed !important;
  left: 18px !important;
  bottom: 18px !important;
  z-index: 99998 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: auto !important;
  min-width: 210px !important;
  height: auto !important;
  min-height: 44px !important;
  padding: 12px 18px !important;
  border-radius: 14px !important;
  background: #0ea5e9 !important;
  color: #00111a !important;
  font-family: Arial, sans-serif !important;
  font-size: 16px !important;
  font-weight: bold !important;
  line-height: 1.2 !important;
  text-align: center !important;
  text-decoration: none !important;
  white-space: nowrap !important;
  overflow: visible !important;
  box-shadow: 0 8px 25px rgba(0,0,0,.35) !important;
  direction: rtl !important;
  unicode-bidi: plaintext !important;
}
.rights-report-public-link:hover,
a[href="/rights-holder-report"]:hover {
  background: #22d3ee !important;
}
</style>
`;

const jsFix = `
<script id="rights-report-button-text-fix">
(function(){
  function fixRightsButton(){
    var links = document.querySelectorAll('a[href="/rights-holder-report"], .rights-report-public-link');
    links.forEach(function(a){
      a.classList.add('rights-report-public-link');
      if(!a.textContent || !a.textContent.trim()){
        a.textContent = 'דיווח בעל זכויות / חברה';
      }
      a.style.position = 'fixed';
      a.style.left = '18px';
      a.style.bottom = '18px';
      a.style.zIndex = '99998';
      a.style.width = 'auto';
      a.style.minWidth = '210px';
      a.style.height = 'auto';
      a.style.minHeight = '44px';
      a.style.borderRadius = '14px';
      a.style.padding = '12px 18px';
      a.style.whiteSpace = 'nowrap';
      a.style.overflow = 'visible';
      a.style.display = 'inline-flex';
      a.style.alignItems = 'center';
      a.style.justifyContent = 'center';
    });
  }
  window.addEventListener('DOMContentLoaded', fixRightsButton);
  setTimeout(fixRightsButton, 300);
  setTimeout(fixRightsButton, 1000);
})();
</script>
`;

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/rights-holder-report') && !html.includes('rights-report-public-link')) {
    return;
  }

  if (!html.includes('rights-report-button-style-fix')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, cssFix + '\n</head>');
    } else {
      html = cssFix + '\n' + html;
    }
  }

  if (!html.includes('rights-report-button-text-fix')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, jsFix + '\n</body>');
    } else {
      html += '\n' + jsFix + '\n';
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
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith('.html')) patchHtml(full);
  }
}

walk(publicDir);

console.log('סיום תיקון כפתור דיווח חברה.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5 בדפדפן');
