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

const oldFiles = [
  'remove-broken-bidi-artifact.js',
  'bidi-professional-fix.js',
  'bidi-professional-fix.css',
  'final-two-issues-fix.js',
  'final-two-issues-fix.css',
  'toggle-position-fix.css',
  'header-logo-translation-layout-fix.js'
];

// מנטרל קבצים ישנים שכנראה מחזירים את הבעיה
oldFiles.forEach(function(name){
  const full = path.join(jsDir, name);
  if (fs.existsSync(full)) {
    const disabled = full + '.disabled';
    try {
      fs.renameSync(full, disabled);
      console.log('נוטרל:', disabled);
    } catch(e) {
      console.log('לא הצלחתי לנטרל:', full, e.message);
    }
  }

  const rootCss = path.join(publicDir, name);
  if (fs.existsSync(rootCss)) {
    const disabled = rootCss + '.disabled';
    try {
      fs.renameSync(rootCss, disabled);
      console.log('נוטרל:', disabled);
    } catch(e) {}
  }
});

const finalCssPath = path.join(jsDir, 'clean-final-ui-fix.css');
const finalJsPath = path.join(jsDir, 'clean-final-ui-fix.js');

const css = `
/* CLEAN FINAL UI FIX */

/* מונע בריחה לרוחב */
html, body {
  overflow-x: hidden !important;
  max-width: 100vw !important;
}

*, *::before, *::after {
  box-sizing: border-box !important;
}

/* טופס דיווח חברה */
#rightsForm,
form,
.report-form,
.form-container,
.rights-form {
  overflow-x: hidden !important;
  max-width: 100% !important;
}

/* רק checkbox רגיל - לא להפוך אותו לכפתור עגול */
#rightsForm input[type="checkbox"],
form input[type="checkbox"] {
  position: static !important;
  display: inline-block !important;
  width: 16px !important;
  height: 16px !important;
  min-width: 16px !important;
  min-height: 16px !important;
  max-width: 16px !important;
  max-height: 16px !important;
  padding: 0 !important;
  margin: 0 8px !important;
  border-radius: 3px !important;
  transform: none !important;
  right: auto !important;
  left: auto !important;
  top: auto !important;
  bottom: auto !important;
  flex-shrink: 0 !important;
  appearance: auto !important;
  -webkit-appearance: checkbox !important;
}

/* השורה של ההצהרה */
#rightsForm label,
#rightsForm .checkbox-row,
#rightsForm .agreement-row {
  max-width: 100% !important;
  white-space: normal !important;
  overflow-wrap: break-word !important;
}

/* הסתרת שארית טקסט שבורה */
.clean-final-hidden {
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
  function textIsBroken(t){
    if(!t) return false;
    t = t.trim();

    const exact = [
      "\\\\\\\\ח", "ח\\\\\\\\", "/ח", "ח/",
      "\\\\\\\\n", "n\\\\\\\\", "/n", "n/",
      "\\\\\\\\h", "h\\\\\\\\", "/h", "h/"
    ];

    if (exact.includes(t)) return true;

    // אות אחת/שתיים עם סלש - זה הזבל שרואים בצד
    if (t.length <= 3 && /[\\\\/]/.test(t) && /[A-Za-zא-ת]/.test(t)) return true;

    return false;
  }

  function cleanBrokenText(){
    document.querySelectorAll('div,span,p,label,b,strong,i,em').forEach(function(el){
      if (el.children && el.children.length > 0) return;
      const t = (el.innerText || el.textContent || '').trim();
      if (textIsBroken(t)) {
        el.classList.add('clean-final-hidden');
        el.style.display = 'none';
        el.style.visibility = 'hidden';
        el.style.opacity = '0';
        el.innerText = '';
      }
    });
  }

  function fixRightsCheckbox(){
    const form = document.querySelector('#rightsForm') || document.querySelector('form');
    if (!form) return;

    form.querySelectorAll('input[type="checkbox"]').forEach(function(cb){
      cb.style.position = 'static';
      cb.style.display = 'inline-block';
      cb.style.width = '16px';
      cb.style.height = '16px';
      cb.style.minWidth = '16px';
      cb.style.minHeight = '16px';
      cb.style.maxWidth = '16px';
      cb.style.maxHeight = '16px';
      cb.style.borderRadius = '3px';
      cb.style.transform = 'none';
      cb.style.right = 'auto';
      cb.style.left = 'auto';
      cb.style.top = 'auto';
      cb.style.bottom = 'auto';
      cb.style.margin = '0 8px';
      cb.style.webkitAppearance = 'checkbox';
      cb.style.appearance = 'auto';
    });
  }

  function run(){
    cleanBrokenText();
    fixRightsCheckbox();
    document.documentElement.style.overflowX = 'hidden';
    if(document.body) document.body.style.overflowX = 'hidden';
  }

  window.addEventListener('DOMContentLoaded', function(){
    run();
    setInterval(run, 1000);
  });

  window.addEventListener('load', run);
  document.addEventListener('click', function(){
    setTimeout(run, 100);
    setTimeout(run, 500);
  });
})();
`;

fs.writeFileSync(finalCssPath, css, 'utf8');
fs.writeFileSync(finalJsPath, js, 'utf8');
console.log('נוצר:', finalCssPath);
console.log('נוצר:', finalJsPath);

// מנקה חיבורים ישנים מה-HTML ומוסיף רק את התיקון הסופי
const oldRefs = [
  '/js/remove-broken-bidi-artifact.js',
  '/js/bidi-professional-fix.js',
  '/js/bidi-professional-fix.css',
  '/js/final-two-issues-fix.js',
  '/js/final-two-issues-fix.css',
  '/toggle-position-fix.css',
  '/js/header-logo-translation-layout-fix.js'
];

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  oldRefs.forEach(function(ref){
    const escaped = ref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html.replace(new RegExp('\\s*<script\\s+src=["\\']' + escaped + '["\\']\\s*><\\/script>\\s*', 'gi'), '\\n');
    html = html.replace(new RegExp('\\s*<link\\s+rel=["\\']stylesheet["\\']\\s+href=["\\']' + escaped + '["\\']\\s*>\\s*', 'gi'), '\\n');
  });

  if (!html.includes('/js/clean-final-ui-fix.css')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/js/clean-final-ui-fix.css">\\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/js/clean-final-ui-fix.css">\\n' + html;
    }
  }

  if (!html.includes('/js/clean-final-ui-fix.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/clean-final-ui-fix.js"></script>\\n</body>');
    } else {
      html += '\\n<script src="/js/clean-final-ui-fix.js"></script>\\n';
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
console.log('סיום: נוקו תיקונים ישנים והותקן תיקון סופי נקי.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
