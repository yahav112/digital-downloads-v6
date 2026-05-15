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

// 1) מנטרל את הקובץ הקודם שיכול לשכפל/להשאיר שאריות
const oldCleaner = path.join(jsDir, 'remove-broken-bidi-artifact.js');
if (fs.existsSync(oldCleaner)) {
  fs.renameSync(oldCleaner, oldCleaner + '.disabled');
  console.log('נוטרל קובץ ישן:', oldCleaner + '.disabled');
}

// 2) יוצר תיקון סופי: מסתיר אלמנט שבור + מתקן בריחת toggle
const finalJs = path.join(jsDir, 'final-two-issues-fix.js');
const finalCss = path.join(jsDir, 'final-two-issues-fix.css');

const css = `
/* FINAL TWO ISSUES FIX */

/* מונע גלילה/בריחה לרוחב */
html, body {
  overflow-x: hidden !important;
  max-width: 100vw !important;
  box-sizing: border-box !important;
}

*, *::before, *::after {
  box-sizing: border-box !important;
}

/* תיקון טופס דיווח חברה */
.report-form,
.form-container,
.dashboard-container,
.rights-form,
#rightsForm,
form {
  max-width: 100% !important;
  overflow-x: hidden !important;
}

/* תיקון כפתורי toggle/checkbox שלא יברחו מהקופסה */
.toggle-switch,
.switch,
.toggle,
input[type="checkbox"] {
  max-width: 100% !important;
  flex-shrink: 0 !important;
}

/* אם יש עטיפה לשורה */
.form-row,
.field-row,
.checkbox-row,
.agreement-row {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  flex-wrap: wrap !important;
  max-width: 100% !important;
}

/* אלמנטים שבורים של RTL/LTR */
.broken-bidi-artifact-final {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  width: 0 !important;
  height: 0 !important;
  overflow: hidden !important;
  pointer-events: none !important;
}
`;

const js = `
(function(){
  function isBadText(txt){
    if(!txt) return false;
    txt = txt.trim();

    const bad = [
      "\\\\\\\\ח", "ח\\\\\\\\", "/ח", "ח/",
      "\\\\\\\\h", "h\\\\\\\\", "/h", "h/",
      "\\\\\\\\n", "n\\\\\\\\", "/n", "n/"
    ];

    if (bad.includes(txt)) return true;

    // כל שארית קצרה מאוד עם סלש ואות — מסתירים
    if (txt.length <= 3 && /[\\\\/]/.test(txt) && /[A-Za-zא-ת]/.test(txt)) return true;

    return false;
  }

  function removeBrokenArtifacts(){
    document.querySelectorAll("div,span,p,label,strong,b,i,em").forEach(function(el){
      if (el.children && el.children.length > 0) return;

      const txt = (el.innerText || el.textContent || "").trim();

      if (isBadText(txt)) {
        el.classList.add("broken-bidi-artifact-final");
        el.style.display = "none";
        el.style.visibility = "hidden";
        el.style.opacity = "0";
        el.style.width = "0";
        el.style.height = "0";
        el.style.overflow = "hidden";
      }
    });
  }

  function fixToggleOverflow(){
    document.documentElement.style.overflowX = "hidden";
    if(document.body) document.body.style.overflowX = "hidden";

    document.querySelectorAll("form, #rightsForm, .report-form, .form-container, .rights-form").forEach(function(el){
      el.style.maxWidth = "100%";
      el.style.overflowX = "hidden";
      el.style.boxSizing = "border-box";
    });

    document.querySelectorAll("input[type='checkbox'], .switch, .toggle, .toggle-switch").forEach(function(el){
      el.style.maxWidth = "100%";
      el.style.flexShrink = "0";
      el.style.boxSizing = "border-box";
    });
  }

  function runFinalFix(){
    removeBrokenArtifacts();
    fixToggleOverflow();
  }

  window.addEventListener("DOMContentLoaded", function(){
    runFinalFix();
    setInterval(runFinalFix, 800);
  });

  window.addEventListener("load", function(){
    runFinalFix();
  });

  document.addEventListener("click", function(){
    setTimeout(runFinalFix, 100);
    setTimeout(runFinalFix, 500);
  });

  window.finalTwoIssuesFix = runFinalFix;
})();
`;

fs.writeFileSync(finalCss, css, 'utf8');
fs.writeFileSync(finalJs, js, 'utf8');

console.log('נוצר:', finalCss);
console.log('נוצר:', finalJs);

// 3) מסיר חיבורים ישנים ומחבר את התיקון הסופי לכל HTML
function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  // מסיר סקריפט ישן שיצר בעיות
  html = html.replace(/\s*<script\s+src=["']\/js\/remove-broken-bidi-artifact\.js["']\s*><\/script>\s*/gi, '\n');

  if (!html.includes('/js/final-two-issues-fix.css')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/js/final-two-issues-fix.css">\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/js/final-two-issues-fix.css">\n' + html;
    }
  }

  if (!html.includes('/js/final-two-issues-fix.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/final-two-issues-fix.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/final-two-issues-fix.js"></script>\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('עודכן:', filePath);
  }
}

function walk(dir){
  for(const item of fs.readdirSync(dir)){
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if(stat.isDirectory()) walk(full);
    else if(item.toLowerCase().endsWith('.html')) patchHtml(full);
  }
}

walk(publicDir);

console.log('');
console.log('סיום תיקון שתי הבעיות האחרונות.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
