const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}
if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });

const cssPath = path.join(jsDir, 'rights-submit-button-only-fix.css');
const jsPath = path.join(jsDir, 'rights-submit-button-only-fix.js');

const css = `
/* ONLY FIX RIGHTS HOLDER REPORT SUBMIT BUTTON */
body:has(form) button[type="submit"],
#rightsForm button[type="submit"],
#rightsForm .submit-btn,
.rights-form button[type="submit"],
form[action*="rights"] button[type="submit"] {
  position: static !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: auto !important;
  min-width: 180px !important;
  max-width: 100% !important;
  height: auto !important;
  min-height: 44px !important;
  padding: 12px 22px !important;
  margin-top: 14px !important;
  border: 0 !important;
  border-radius: 12px !important;
  background: #06b6d4 !important;
  color: #00111a !important;
  font-family: Arial, sans-serif !important;
  font-size: 16px !important;
  font-weight: 700 !important;
  line-height: 1.2 !important;
  text-align: center !important;
  white-space: nowrap !important;
  overflow: visible !important;
  transform: none !important;
  right: auto !important;
  left: auto !important;
  top: auto !important;
  bottom: auto !important;
  box-shadow: none !important;
  cursor: pointer !important;
  direction: rtl !important;
  unicode-bidi: plaintext !important;
}
`;

const js = `
(function(){
  function fixSubmitButton(){
    var path = window.location.pathname || "";
    if (!path.includes("rights-holder-report")) return;

    var buttons = document.querySelectorAll(
      '#rightsForm button[type="submit"], .rights-form button[type="submit"], form button[type="submit"], button.submit-btn'
    );

    buttons.forEach(function(btn){
      var lang = localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || "he";
      var wanted = lang === "en" ? "Submit Official Report" : "שלח דיווח רשמי";

      if (!btn.textContent || !btn.textContent.trim() || btn.textContent.trim().length < 3) {
        btn.textContent = wanted;
      }

      btn.style.position = "static";
      btn.style.display = "inline-flex";
      btn.style.alignItems = "center";
      btn.style.justifyContent = "center";
      btn.style.width = "auto";
      btn.style.minWidth = "180px";
      btn.style.height = "auto";
      btn.style.minHeight = "44px";
      btn.style.padding = "12px 22px";
      btn.style.marginTop = "14px";
      btn.style.borderRadius = "12px";
      btn.style.background = "#06b6d4";
      btn.style.color = "#00111a";
      btn.style.fontWeight = "700";
      btn.style.fontSize = "16px";
      btn.style.whiteSpace = "nowrap";
      btn.style.overflow = "visible";
      btn.style.transform = "none";
      btn.style.right = "auto";
      btn.style.left = "auto";
      btn.style.top = "auto";
      btn.style.bottom = "auto";
      btn.style.boxShadow = "none";
      btn.style.direction = lang === "en" ? "ltr" : "rtl";
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    fixSubmitButton();
    setTimeout(fixSubmitButton, 300);
    setTimeout(fixSubmitButton, 1000);
  });

  window.addEventListener("load", fixSubmitButton);

  document.addEventListener("click", function(){
    setTimeout(fixSubmitButton, 100);
    setTimeout(fixSubmitButton, 500);
  });
})();
`;

fs.writeFileSync(cssPath, css, 'utf8');
fs.writeFileSync(jsPath, js, 'utf8');

const page = path.join(publicDir, 'rights-holder-report.html');
if (!fs.existsSync(page)) {
  console.error('לא נמצא public/rights-holder-report.html');
  process.exit(1);
}

let html = fs.readFileSync(page, 'utf8');
const original = html;

if (!html.includes('/js/rights-submit-button-only-fix.css')) {
  if (html.toLowerCase().includes('</head>')) {
    html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/js/rights-submit-button-only-fix.css">\n</head>');
  } else {
    html = '<link rel="stylesheet" href="/js/rights-submit-button-only-fix.css">\n' + html;
  }
}

if (!html.includes('/js/rights-submit-button-only-fix.js')) {
  if (html.toLowerCase().includes('</body>')) {
    html = html.replace(/<\/body>/i, '<script src="/js/rights-submit-button-only-fix.js"></script>\n</body>');
  } else {
    html += '\n<script src="/js/rights-submit-button-only-fix.js"></script>\n';
  }
}

if (html !== original) {
  fs.writeFileSync(page, html, 'utf8');
  console.log('עודכן:', page);
}

console.log('DONE - fixed only rights report submit button');
