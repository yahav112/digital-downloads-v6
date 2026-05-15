const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

if (!fs.existsSync(jsDir)) {
  fs.mkdirSync(jsDir, { recursive: true });
}

const cssFile = path.join(jsDir, 'final-ui-polish-fix.css');
const jsFile = path.join(jsDir, 'final-ui-polish-fix.js');

const css = `
/* FINAL UI POLISH FIX */

/* מונע בריחה לרוחב */
html, body {
  overflow-x: hidden !important;
  max-width: 100vw !important;
}

/* לא נוגעים בכפתורי שפה / דיווח */
#floating-language-switcher,
#sidebar-language-switcher,
#auto-language-switcher,
#login-force-lang-switcher {
  display: flex !important;
  visibility: visible !important;
}

/* תיקון סדר שדות התחברות */
.login-card,
.auth-card,
.login-form,
.auth-form,
form {
  box-sizing: border-box !important;
}

.login-card input,
.auth-card input,
.login-form input,
.auth-form input {
  display: block !important;
  width: 100% !important;
  box-sizing: border-box !important;
}

/* תיקון checkbox רגיל — בלי להפוך אותו לעיגול ענק */
input[type="checkbox"] {
  appearance: auto !important;
  -webkit-appearance: checkbox !important;
  position: static !important;
  transform: none !important;
}

/* אם נשאר אלמנט זבל */
.final-artifact-hidden {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
  width: 0 !important;
  height: 0 !important;
  overflow: hidden !important;
}
`;

const js = `
(function(){
  function isProtected(el){
    if (!el) return true;

    if (
      el.closest('#floating-language-switcher') ||
      el.closest('#sidebar-language-switcher') ||
      el.closest('#auto-language-switcher') ||
      el.closest('#login-force-lang-switcher')
    ) return true;

    const id = (el.id || '').toLowerCase();
    const cls = (el.className || '').toString().toLowerCase();

    if (
      id.includes('language') ||
      id.includes('lang') ||
      id.includes('report') ||
      id.includes('rights') ||
      id.includes('login') ||
      cls.includes('language') ||
      cls.includes('lang') ||
      cls.includes('report') ||
      cls.includes('rights') ||
      cls.includes('login')
    ) return true;

    if (el.querySelector && el.querySelector('input,button,a,img,svg,form,textarea,select')) return true;

    return false;
  }

  function looksLikeBrokenArtifact(el){
    if (isProtected(el)) return false;

    const style = window.getComputedStyle(el);
    const pos = style.position;
    if (pos !== 'fixed' && pos !== 'absolute') return false;

    const txt = (el.innerText || el.textContent || '').trim();

    const rect = el.getBoundingClientRect();
    const tiny = rect.width <= 80 && rect.height <= 60;

    const badTexts = ['וח','\\\\ח','ח\\\\','/ח','ח/','n\\\\','\\\\n','h\\\\','\\\\h','/h','h/'];

    if (badTexts.includes(txt)) return true;

    if (txt.length <= 3 && tiny) return true;

    // אלמנט ריק קטן בצד המסך
    if (txt.length === 0 && tiny) return true;

    return false;
  }

  function cleanArtifacts(){
    document.querySelectorAll('body > div, body > span, body > p, div, span, p').forEach(function(el){
      if (looksLikeBrokenArtifact(el)) {
        el.classList.add('final-artifact-hidden');
        el.style.display = 'none';
        el.style.visibility = 'hidden';
        el.style.opacity = '0';
        el.innerHTML = '';
      }
    });
  }

  function fixLoginOrder(){
    const path = window.location.pathname.toLowerCase();
    if (!path.includes('login')) return;

    const card = document.querySelector('.login-card, .auth-card, form');
    if (!card) return;

    // שומר על שדות תקינים ולא נותן להם לצאת מהכרטיס
    card.querySelectorAll('input').forEach(function(input){
      input.style.width = '100%';
      input.style.boxSizing = 'border-box';
      input.style.display = 'block';
    });
  }

  function run(){
    cleanArtifacts();
    fixLoginOrder();
    document.documentElement.style.overflowX = 'hidden';
    if (document.body) document.body.style.overflowX = 'hidden';
  }

  window.addEventListener('DOMContentLoaded', function(){
    run();
    setTimeout(run, 300);
    setTimeout(run, 1000);
    setInterval(run, 1200);
  });

  window.addEventListener('load', run);

  document.addEventListener('click', function(){
    setTimeout(run, 100);
    setTimeout(run, 500);
  });
})();
`;

fs.writeFileSync(cssFile, css, 'utf8');
fs.writeFileSync(jsFile, js, 'utf8');

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/final-ui-polish-fix.css')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/js/final-ui-polish-fix.css">\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/js/final-ui-polish-fix.css">\n' + html;
    }
  }

  if (!html.includes('/js/final-ui-polish-fix.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/final-ui-polish-fix.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/final-ui-polish-fix.js"></script>\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('עודכן:', filePath);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(function(item){
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
    } else if (item.toLowerCase().endsWith('.html')) {
      patchHtml(full);
    }
  });
}

walk(publicDir);

console.log('DONE');
