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

fs.writeFileSync(path.join(jsDir, "admin-english-broken-text-cleaner.js"), `
(function(){
  function isAdminPage(){
    return location.pathname.includes("/admin");
  }

  function isEnglish(){
    const lang =
      localStorage.getItem("site_lang") ||
      localStorage.getItem("language") ||
      localStorage.getItem("lang") ||
      document.documentElement.lang ||
      "";
    return String(lang).toLowerCase().includes("en") || document.documentElement.dir === "ltr";
  }

  function badText(t){
    if (!t) return false;
    t = String(t).trim();

    if (t === "\\\\ח\\\\ח\\\\ח" || t === "\\\\חחח" || t === "\\\\חוח" || t === "\\\\n" || t === "n\\\\") return true;
    if (t.length <= 12 && /[\\\\/]/.test(t) && /[א-ת]/.test(t)) return true;
    if (t.length <= 14 && /^[\\\\/א-ת\\s]+$/.test(t) && /[\\\\/]/.test(t)) return true;

    return false;
  }

  function clean(){
    if (!isAdminPage()) return;
    if (!isEnglish()) return;

    document.body.classList.add("admin-english-clean-page");

    Array.from(document.body.childNodes).forEach(function(node){
      if (node.nodeType === Node.TEXT_NODE && badText(node.nodeValue)) node.remove();
    });

    document.querySelectorAll("body *").forEach(function(el){
      if (el.id === "language-switcher") return;
      if (el.querySelector("input,button,a,form,select,textarea,img,svg")) return;

      const t = (el.textContent || "").trim();
      if (badText(t)) el.remove();
    });
  }

  window.addEventListener("DOMContentLoaded", clean);
  window.addEventListener("load", clean);
  setTimeout(clean, 200);
  setTimeout(clean, 800);
  setTimeout(clean, 1500);
  setInterval(clean, 1200);
})();
`, "utf8");

fs.writeFileSync(path.join(cssDir, "admin-english-broken-text-cleaner.css"), `
body.admin-english-clean-page{
  overflow-x:hidden !important;
}
body.admin-english-clean-page .floating-text,
body.admin-english-clean-page .broken-text,
body.admin-english-clean-page .rtl-debug,
body.admin-english-clean-page .language-fragment{
  display:none !important;
  visibility:hidden !important;
  opacity:0 !important;
  pointer-events:none !important;
}
`, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  const name = path.basename(filePath).toLowerCase();
  const looksAdmin =
    name.includes("admin") ||
    html.includes("ADMIN PANEL") ||
    html.includes("פאנל מנהל") ||
    html.includes("Dashboard") ||
    html.includes("לוח בקרה");

  if (!looksAdmin) return;

  if (!html.includes("/css/admin-english-broken-text-cleaner.css")) {
    html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/admin-english-broken-text-cleaner.css">\\n</head>');
  }

  if (!html.includes("/js/admin-english-broken-text-cleaner.js")) {
    html = html.replace(/<\/body>/i, '<script src="/js/admin-english-broken-text-cleaner.js"></script>\\n</body>');
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Updated:", filePath);
  }
}

function walk(dir){
  fs.readdirSync(dir).forEach(function(item){
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html")) patchHtml(full);
  });
}

walk(publicDir);
console.log("DONE - admin English broken text cleaned");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
