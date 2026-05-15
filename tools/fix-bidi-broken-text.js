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

const cssPath = path.join(jsDir, 'bidi-professional-fix.css');
const jsPath = path.join(jsDir, 'bidi-professional-fix.js');

const css = `
/* PROFESSIONAL RTL/LTR BIDI FIX */
html[dir="rtl"] {
  direction: rtl !important;
}

html[dir="ltr"] {
  direction: ltr !important;
}

html[dir="rtl"] body {
  direction: rtl !important;
}

html[dir="ltr"] body {
  direction: ltr !important;
}

/* מונע אותיות הפוכות / טקסט שבור */
html[dir="rtl"] h1,
html[dir="rtl"] h2,
html[dir="rtl"] h3,
html[dir="rtl"] p,
html[dir="rtl"] span,
html[dir="rtl"] label,
html[dir="rtl"] button,
html[dir="rtl"] a,
html[dir="rtl"] div {
  unicode-bidi: plaintext !important;
}

html[dir="ltr"] h1,
html[dir="ltr"] h2,
html[dir="ltr"] h3,
html[dir="ltr"] p,
html[dir="ltr"] span,
html[dir="ltr"] label,
html[dir="ltr"] button,
html[dir="ltr"] a,
html[dir="ltr"] div {
  unicode-bidi: plaintext !important;
}

/* טפסים */
input,
textarea,
select {
  unicode-bidi: plaintext !important;
}

html[dir="rtl"] input,
html[dir="rtl"] textarea,
html[dir="rtl"] select {
  direction: rtl !important;
  text-align: right !important;
}

html[dir="ltr"] input,
html[dir="ltr"] textarea,
html[dir="ltr"] select {
  direction: ltr !important;
  text-align: left !important;
}

/* מונע טקסטים קטנים שנתקעו בצד */
.bidi-broken-text-hidden {
  display: none !important;
}
`;

const js = `
(function(){
  function getLang(){
    return localStorage.getItem("interface_language") ||
           localStorage.getItem("site_lang") ||
           document.documentElement.lang ||
           "he";
  }

  function fixDirection(){
    var lang = getLang();
    var dir = lang === "en" ? "ltr" : "rtl";

    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "he");
    if (document.body) document.body.setAttribute("dir", dir);

    document.querySelectorAll("h1,h2,h3,p,span,label,button,a,div,input,textarea,select").forEach(function(el){
      if (el.closest("#auto-language-switcher") ||
          el.closest("#floating-language-switcher") ||
          el.closest("#sidebar-language-switcher") ||
          el.closest("#login-force-lang-switcher")) {
        return;
      }

      el.style.unicodeBidi = "plaintext";

      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT") {
        el.style.direction = dir;
        el.style.textAlign = dir === "rtl" ? "right" : "left";
      }
    });

    cleanBrokenFloatingLetters();
  }

  function cleanBrokenFloatingLetters(){
    document.querySelectorAll("span,div,p").forEach(function(el){
      if (el.children.length > 0) return;

      var t = (el.textContent || "").trim();

      // מנקה שאריות קטנות כמו \\ח / h / אות בודדת שנתקעו במסך
      if (
        t === "\\\\ח" ||
        t === "/ח" ||
        t === "ח/" ||
        t === "h\\\\" ||
        t === "\\\\h" ||
        t === "h/" ||
        t === "/h"
      ) {
        el.classList.add("bidi-broken-text-hidden");
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    fixDirection();
    setTimeout(fixDirection, 200);
    setTimeout(fixDirection, 700);
    setTimeout(fixDirection, 1500);
  });

  window.addEventListener("load", function(){
    fixDirection();

    if (document.body) {
      var obs = new MutationObserver(function(){
        setTimeout(fixDirection, 80);
      });

      obs.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  });

  document.addEventListener("click", function(){
    setTimeout(fixDirection, 100);
    setTimeout(fixDirection, 500);
  });

  window.fixBidiProfessional = fixDirection;
})();
`;

fs.writeFileSync(cssPath, css, 'utf8');
fs.writeFileSync(jsPath, js, 'utf8');

console.log('נוצר CSS:', cssPath);
console.log('נוצר JS:', jsPath);

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/bidi-professional-fix.css')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/js/bidi-professional-fix.css">\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/js/bidi-professional-fix.css">\n' + html;
    }
  }

  if (!html.includes('/js/bidi-professional-fix.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/bidi-professional-fix.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/bidi-professional-fix.js"></script>\n';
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
console.log('סיום תיקון מקצועי RTL/LTR.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
