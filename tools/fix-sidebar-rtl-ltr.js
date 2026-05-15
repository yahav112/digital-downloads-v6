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

const cssFile = path.join(jsDir, 'sidebar-rtl-ltr-fix.css');
const jsFile = path.join(jsDir, 'sidebar-rtl-ltr-fix.js');

const css = `
/* SIDEBAR RTL/LTR FIX */
html[dir="rtl"] .sidebar,
html[dir="rtl"] .sidebar *,
html[dir="rtl"] aside,
html[dir="rtl"] aside *,
html[dir="rtl"] nav,
html[dir="rtl"] nav * {
  direction: rtl !important;
  text-align: right !important;
}

html[dir="ltr"] .sidebar,
html[dir="ltr"] .sidebar *,
html[dir="ltr"] aside,
html[dir="ltr"] aside *,
html[dir="ltr"] nav,
html[dir="ltr"] nav * {
  direction: ltr !important;
  text-align: left !important;
}

html[dir="rtl"] .nav-item,
html[dir="rtl"] .menu-item,
html[dir="rtl"] .sidebar a,
html[dir="rtl"] aside a,
html[dir="rtl"] nav a,
html[dir="rtl"] .logout,
html[dir="rtl"] button {
  direction: rtl !important;
  text-align: right !important;
}

html[dir="ltr"] .nav-item,
html[dir="ltr"] .menu-item,
html[dir="ltr"] .sidebar a,
html[dir="ltr"] aside a,
html[dir="ltr"] nav a,
html[dir="ltr"] .logout,
html[dir="ltr"] button {
  direction: ltr !important;
  text-align: left !important;
}

/* מונע בריחת טקסט החוצה */
.sidebar,
aside,
nav {
  overflow-x: hidden !important;
}

.sidebar a,
aside a,
nav a,
.sidebar button,
aside button,
nav button {
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
`;

const js = `
(function(){
  function getLang(){
    return localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || document.documentElement.lang || "he";
  }

  function applySidebarDirection(){
    var lang = getLang();
    var dir = lang === "en" ? "ltr" : "rtl";

    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "he");
    if (document.body) document.body.setAttribute("dir", dir);

    var selectors = [
      ".sidebar",
      "aside",
      "nav",
      ".nav-item",
      ".menu-item",
      ".logout",
      "a",
      "button"
    ];

    selectors.forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){
        if (el.closest("#auto-language-switcher") || el.closest("#login-force-lang-switcher")) return;

        el.style.direction = dir;
        el.style.textAlign = dir === "rtl" ? "right" : "left";
        el.style.unicodeBidi = "plaintext";
      });
    });

    // תיקון מיוחד לכפתור יציאה מהחשבון
    document.querySelectorAll("button, a, div, span").forEach(function(el){
      var txt = (el.textContent || "").trim();
      if (txt.includes("יציאה") || txt.includes("Logout")) {
        el.style.direction = dir;
        el.style.textAlign = "center";
        el.style.whiteSpace = "nowrap";
        el.style.overflow = "hidden";
        el.style.textOverflow = "ellipsis";
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    applySidebarDirection();
    setTimeout(applySidebarDirection, 200);
    setTimeout(applySidebarDirection, 700);
    setTimeout(applySidebarDirection, 1500);
  });

  document.addEventListener("click", function(){
    setTimeout(applySidebarDirection, 100);
  });

  var obs = new MutationObserver(function(){
    setTimeout(applySidebarDirection, 80);
  });

  window.addEventListener("load", function(){
    if(document.body){
      obs.observe(document.body, { childList:true, subtree:true, characterData:true });
    }
  });

  window.fixSidebarDirection = applySidebarDirection;
})();
`;

fs.writeFileSync(cssFile, css, 'utf8');
fs.writeFileSync(jsFile, js, 'utf8');

console.log('נוצר CSS:', cssFile);
console.log('נוצר JS:', jsFile);

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/sidebar-rtl-ltr-fix.css')) {
    if (html.toLowerCase().includes('</head>')) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/js/sidebar-rtl-ltr-fix.css">\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/js/sidebar-rtl-ltr-fix.css">\n' + html;
    }
  }

  if (!html.includes('/js/sidebar-rtl-ltr-fix.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/sidebar-rtl-ltr-fix.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/sidebar-rtl-ltr-fix.js"></script>\n';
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
console.log('סיום תיקון RTL/LTR ל-sidebar.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
