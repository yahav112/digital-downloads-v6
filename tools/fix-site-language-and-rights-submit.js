const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

const autoLang = path.join(jsDir, 'auto-interface-language.js');
if (!fs.existsSync(autoLang)) {
  console.error('לא נמצא public/js/auto-interface-language.js');
  console.error('קודם תתקין את מערכת החלפת השפה האוטומטית.');
  process.exit(1);
}

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  html = html.replace(/\s*<script\s+src=["']\/js\/language\.js["']\s*><\/script>\s*/gi, '\n');

  if (!html.includes('/js/auto-interface-language.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/auto-interface-language.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/auto-interface-language.js"></script>\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('חובר תרגום ל:', filePath);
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

const rightsFile = path.join(publicDir, 'rights-holder-report.html');
if (fs.existsSync(rightsFile)) {
  let html = fs.readFileSync(rightsFile, 'utf8');
  const original = html;

  const cssFix = `
<style id="rights-submit-button-fix">
#rightsForm button[type="submit"],
#rightsForm button,
button[type="submit"] {
  width: auto !important;
  min-width: 170px !important;
  height: auto !important;
  min-height: 46px !important;
  padding: 13px 20px !important;
  border-radius: 12px !important;
  background: #06b6d4 !important;
  color: #00111a !important;
  font-family: Arial, sans-serif !important;
  font-size: 16px !important;
  font-weight: bold !important;
  line-height: 1.2 !important;
  text-align: center !important;
  white-space: nowrap !important;
  overflow: visible !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  direction: rtl !important;
  unicode-bidi: plaintext !important;
  box-shadow: none !important;
}
html[dir="ltr"] #rightsForm button[type="submit"],
html[dir="ltr"] #rightsForm button {
  direction: ltr !important;
}
</style>
`;

  const jsFix = `
<script id="rights-submit-button-text-fix">
(function(){
  function fixRightsSubmit(){
    var lang = localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || document.documentElement.lang || "he";
    var btns = document.querySelectorAll('#rightsForm button[type="submit"], #rightsForm button');
    btns.forEach(function(btn){
      if (!btn.textContent || !btn.textContent.trim()) {
        btn.textContent = lang === "en" ? "Submit Official Report" : "שלח דיווח רשמי";
      }
      if (btn.textContent.trim() === "שלח דיווח רשמי" && lang === "en") {
        btn.textContent = "Submit Official Report";
      }
      if (btn.textContent.trim() === "Submit Official Report" && lang === "he") {
        btn.textContent = "שלח דיווח רשמי";
      }
      btn.style.minWidth = "170px";
      btn.style.minHeight = "46px";
      btn.style.padding = "13px 20px";
      btn.style.borderRadius = "12px";
      btn.style.whiteSpace = "nowrap";
      btn.style.overflow = "visible";
      btn.style.display = "inline-flex";
      btn.style.alignItems = "center";
      btn.style.justifyContent = "center";
      btn.style.boxShadow = "none";
    });
  }
  window.addEventListener("DOMContentLoaded", fixRightsSubmit);
  setTimeout(fixRightsSubmit, 200);
  setTimeout(fixRightsSubmit, 800);
  document.addEventListener("click", function(){ setTimeout(fixRightsSubmit, 80); });
})();
</script>
`;

  if (!html.includes('rights-submit-button-fix')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, cssFix + '\n</head>');
    } else {
      html = cssFix + '\n' + html;
    }
  }

  if (!html.includes('rights-submit-button-text-fix')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, jsFix + '\n</body>');
    } else {
      html += '\n' + jsFix + '\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(rightsFile, html, 'utf8');
    console.log('תוקן כפתור שליחת דיווח חברה.');
  }
}

console.log('סיום. עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5 בדפדפן');
