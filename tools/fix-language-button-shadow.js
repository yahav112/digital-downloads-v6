const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

const filesToCheck = [
  path.join(publicDir, 'js', 'auto-interface-language.js'),
  path.join(publicDir, 'js', 'login-translation-force.js'),
  path.join(publicDir, 'js', 'language.js')
];

let changed = false;

for (const file of filesToCheck) {
  if (!fs.existsSync(file)) continue;

  let js = fs.readFileSync(file, 'utf8');
  const original = js;

  js = js.replace(/box-shadow\s*:\s*[^;"']+[;"']/gi, 'box-shadow:none;');
  js = js.replace(/boxShadow\s*=\s*["'][^"']*["']/gi, 'boxShadow = "none"');
  js = js.replace(/box\.style\.boxShadow\s*=\s*["'][^"']*["']/gi, 'box.style.boxShadow = "none"');
  js = js.replace(/btn\.style\.boxShadow\s*=\s*["'][^"']*["']/gi, 'btn.style.boxShadow = "none"');

  if (!js.includes('LANG_BUTTON_SHADOW_FIX')) {
    js += `

// LANG_BUTTON_SHADOW_FIX
(function(){
  function fixLangButtonShadow(){
    var selectors = [
      '#auto-language-switcher',
      '#auto-language-switcher button',
      '#login-force-lang-switcher',
      '#login-force-lang-switcher button',
      '#language-switcher',
      '#language-switcher button'
    ];

    selectors.forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){
        el.style.boxShadow = 'none';
        el.style.filter = 'none';
        el.style.textShadow = 'none';
      });
    });
  }

  window.addEventListener('DOMContentLoaded', fixLangButtonShadow);
  setTimeout(fixLangButtonShadow, 100);
  setTimeout(fixLangButtonShadow, 500);
  setTimeout(fixLangButtonShadow, 1200);
})();
`;
  }

  if (js !== original) {
    fs.writeFileSync(file, js, 'utf8');
    console.log('תוקן צל בקובץ:', file);
    changed = true;
  }
}

const cssFix = `
<style id="language-button-shadow-fix">
#auto-language-switcher,
#auto-language-switcher button,
#login-force-lang-switcher,
#login-force-lang-switcher button,
#language-switcher,
#language-switcher button {
  box-shadow: none !important;
  filter: none !important;
  text-shadow: none !important;
}
</style>
`;

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('language-button-shadow-fix')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, cssFix + '\n</head>');
    } else {
      html = cssFix + '\n' + html;
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('נוסף CSS תיקון צל:', filePath);
    changed = true;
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

if (!changed) {
  console.log('לא נמצאו שינויים לבצע, אולי התיקון כבר קיים.');
}

console.log('');
console.log('סיום תיקון הצל בכפתורי השפה.');
console.log('עכשיו תריץ:');
console.log('Ctrl + C');
console.log('npm start');
console.log('Ctrl + F5 בדפדפן');
