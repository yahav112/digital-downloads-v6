const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תוודא שאתה מריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

if (!fs.existsSync(jsDir)) {
  fs.mkdirSync(jsDir, { recursive: true });
}

const cssFile = path.join(jsDir, 'simple-clean-fix.css');
const jsFile = path.join(jsDir, 'simple-clean-fix.js');

const css = `
html, body {
  overflow-x: hidden !important;
  max-width: 100vw !important;
}

.fix-hidden-broken {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
}

input[type="checkbox"] {
  width: 16px !important;
  height: 16px !important;
  min-width: 16px !important;
  min-height: 16px !important;
  max-width: 16px !important;
  max-height: 16px !important;
  appearance: auto !important;
  -webkit-appearance: checkbox !important;
  border-radius: 3px !important;
  position: static !important;
  transform: none !important;
  right: auto !important;
  left: auto !important;
  top: auto !important;
  bottom: auto !important;
  margin: 0 8px !important;
}
`;

const clientJs = `
(function(){

function isBrokenText(txt){
  if(!txt) return false;
  txt = txt.trim();

  const bad = [
    "\\\\\\\\ח",
    "ח\\\\\\\\",
    "/ח",
    "ח/",
    "\\\\\\\\n",
    "n\\\\\\\\",
    "/n",
    "n/",
    "\\\\\\\\h",
    "h\\\\\\\\",
    "/h",
    "h/"
  ];

  if (bad.includes(txt)) return true;
  if (txt.length <= 3 && /[\\\\/]/.test(txt) && /[A-Za-zא-ת]/.test(txt)) return true;

  return false;
}

function removeBrokenText(){
  document.querySelectorAll('div,span,p,label,b,strong,i,em').forEach(function(el){
    if(el.children && el.children.length > 0) return;

    const txt = (el.innerText || el.textContent || '').trim();

    if(isBrokenText(txt)){
      el.classList.add('fix-hidden-broken');
      el.style.display = 'none';
      el.style.visibility = 'hidden';
      el.style.opacity = '0';
      el.innerHTML = '';
    }
  });
}

function fixCheckbox(){
  document.querySelectorAll('input[type="checkbox"]').forEach(function(cb){
    cb.style.width = '16px';
    cb.style.height = '16px';
    cb.style.minWidth = '16px';
    cb.style.minHeight = '16px';
    cb.style.maxWidth = '16px';
    cb.style.maxHeight = '16px';
    cb.style.appearance = 'auto';
    cb.style.webkitAppearance = 'checkbox';
    cb.style.borderRadius = '3px';
    cb.style.position = 'static';
    cb.style.transform = 'none';
    cb.style.right = 'auto';
    cb.style.left = 'auto';
    cb.style.top = 'auto';
    cb.style.bottom = 'auto';
    cb.style.margin = '0 8px';
  });
}

function run(){
  removeBrokenText();
  fixCheckbox();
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

fs.writeFileSync(cssFile, css, 'utf8');
fs.writeFileSync(jsFile, clientJs, 'utf8');

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/simple-clean-fix.css')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/js/simple-clean-fix.css">\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/js/simple-clean-fix.css">\n' + html;
    }
  }

  if (!html.includes('/js/simple-clean-fix.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/simple-clean-fix.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/simple-clean-fix.js"></script>\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('Updated:', filePath);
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
