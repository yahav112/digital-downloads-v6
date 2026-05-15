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

const cleanerPath = path.join(jsDir, 'remove-broken-bidi-artifact.js');

const cleanerCode = `
(function(){
  function isBrokenBidiText(txt){
    if(!txt) return false;

    txt = txt.trim();

    const badValues = [
      "\\\\\\\\ח",
      "/ח",
      "ח/",
      "\\\\\\\\h",
      "h\\\\\\\\",
      "h/",
      "/h",
      "n\\\\\\\\",
      "\\\\\\\\n",
      "n/",
      "/n"
    ];

    if (badValues.includes(txt)) return true;

    // מנקה שאריות קצרות מאוד שנוצרות מהחלפת RTL/LTR
    if (txt.length <= 3 && /[\\\\/]/.test(txt) && /[A-Za-zא-ת]/.test(txt)) {
      return true;
    }

    return false;
  }

  function cleanBrokenBidiArtifacts(){
    document.querySelectorAll("div,span,p,label,strong,b,i,em").forEach(function(el){
      if (el.children && el.children.length > 0) return;

      const txt = (el.innerText || el.textContent || "").trim();

      if (isBrokenBidiText(txt)) {
        el.remove();
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    cleanBrokenBidiArtifacts();
    setInterval(cleanBrokenBidiArtifacts, 500);
  });

  window.addEventListener("load", function(){
    cleanBrokenBidiArtifacts();

    if (document.body) {
      const obs = new MutationObserver(function(){
        setTimeout(cleanBrokenBidiArtifacts, 50);
      });

      obs.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  });

  document.addEventListener("click", function(){
    setTimeout(cleanBrokenBidiArtifacts, 80);
    setTimeout(cleanBrokenBidiArtifacts, 400);
  });
})();
`;

fs.writeFileSync(cleanerPath, cleanerCode, 'utf8');
console.log('נוצר:', cleanerPath);

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/remove-broken-bidi-artifact.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/remove-broken-bidi-artifact.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/remove-broken-bidi-artifact.js"></script>\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('עודכן:', filePath);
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

console.log('');
console.log('סיום. האלמנט השבור של RTL/LTR ינוקה אוטומטית.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
