const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");
const cssDir = path.join(publicDir, "css");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}

if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });
if (!fs.existsSync(cssDir)) fs.mkdirSync(cssDir, { recursive: true });

const cssPath = path.join(cssDir, "rights-holder-report-broken-text-fix.css");
const jsPath = path.join(jsDir, "rights-holder-report-broken-text-fix.js");

const css = `
/* Fix broken text fragments on rights-holder-report page only */

body.rights-holder-report-page{
  overflow-x:hidden !important;
}

/* hide tiny floating broken rtl/ltr artifacts */
body.rights-holder-report-page .floating-text,
body.rights-holder-report-page .broken-text,
body.rights-holder-report-page .rtl-debug,
body.rights-holder-report-page .language-fragment{
  display:none !important;
  visibility:hidden !important;
  opacity:0 !important;
  pointer-events:none !important;
}
`;

const js = `
(function(){
  function isRightsPage(){
    return location.pathname.includes("rights-holder-report");
  }

  function badText(t){
    if (!t) return false;
    t = t.trim();

    if (t === "\\\\חחח" || t === "\\\\חוח" || t === "\\\\n" || t === "n\\\\" || t === "\\\\ח" || t === "ח\\\\") return true;

    // very short broken fragments with slash/backslash and Hebrew letters
    if (t.length <= 6 && /[\\\\/]/.test(t) && /[א-ת]/.test(t)) return true;

    // repeated broken Hebrew chars in the corner
    if (t.length <= 6 && /^[\\\\/א-ת]+$/.test(t) && /[\\\\/]/.test(t)) return true;

    return false;
  }

  function clean(){
    if (!isRightsPage()) return;

    document.body.classList.add("rights-holder-report-page");

    Array.from(document.body.childNodes).forEach(function(node){
      if (node.nodeType === Node.TEXT_NODE && badText(node.nodeValue)) {
        node.remove();
      }
    });

    document.querySelectorAll("body *").forEach(function(el){
      if (el.id === "language-switcher") return;
      if (el.querySelector("input,button,a,form,select,textarea,img,svg")) return;

      const t = (el.textContent || "").trim();

      if (badText(t)) {
        el.remove();
      }
    });
  }

  window.addEventListener("DOMContentLoaded", clean);
  window.addEventListener("load", clean);
  setTimeout(clean, 200);
  setTimeout(clean, 800);
  setTimeout(clean, 1500);

  // after language switch / refresh scripts
  setInterval(clean, 1200);
})();
`;

fs.writeFileSync(cssPath, css, "utf8");
fs.writeFileSync(jsPath, js, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  const name = path.basename(filePath).toLowerCase();
  const looksRights =
    name.includes("rights") ||
    html.includes("rights-holder-report") ||
    html.includes("דיווח זכויות") ||
    html.includes("שם החברה");

  if (!looksRights) return;

  if (!html.includes("/css/rights-holder-report-broken-text-fix.css")) {
    if (html.toLowerCase().includes("</head>")) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/rights-holder-report-broken-text-fix.css">\\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/css/rights-holder-report-broken-text-fix.css">\\n' + html;
    }
  }

  if (!html.includes("/js/rights-holder-report-broken-text-fix.js")) {
    if (html.toLowerCase().includes("</body>")) {
      html = html.replace(/<\/body>/i, '<script src="/js/rights-holder-report-broken-text-fix.js"></script>\\n</body>');
    } else {
      html += '\\n<script src="/js/rights-holder-report-broken-text-fix.js"></script>\\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Updated:", filePath);
  }
}

function walk(dir){
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html")) patchHtml(full);
  });
}

walk(publicDir);

console.log("DONE - rights-holder-report broken text fixed");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
