const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}
if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });

const fixJsPath = path.join(jsDir, "login-stray-text-cleaner.js");

const fixJs = `
(function(){
  function isLoginPage(){
    return location.pathname === "/" ||
           location.pathname.includes("login") ||
           document.title.toLowerCase().includes("login") ||
           document.body.innerText.includes("Login") ||
           document.body.innerText.includes("כניסה");
  }

  function clean(){
    if (!isLoginPage()) return;

    const badTexts = ["\\\\n", "n\\\\", "\\\\ח", "ח\\\\", "וח", "\\\\ח\\\\"];

    Array.from(document.body.childNodes).forEach(function(node){
      if (node.nodeType === Node.TEXT_NODE) {
        const t = (node.nodeValue || "").trim();
        if (badTexts.includes(t) || /^[\\\\nח/]+$/.test(t)) node.remove();
      }
    });

    document.querySelectorAll("body *").forEach(function(el){
      if (el.id === "language-switcher") return;
      if (el.querySelector("input,button,a,form,select,textarea,img,svg")) return;

      const t = (el.textContent || "").trim();
      if (badTexts.includes(t) || /^[\\\\nח/]+$/.test(t)) el.remove();
    });
  }

  window.addEventListener("DOMContentLoaded", clean);
  window.addEventListener("load", clean);
  setTimeout(clean, 300);
  setTimeout(clean, 1000);
})();
`;

fs.writeFileSync(fixJsPath, fixJs, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  const name = path.basename(filePath).toLowerCase();
  const looksLogin = name.includes("login") || html.includes("admin@test.com") || html.includes("Digital Downloads Platform");

  if (!looksLogin) return;

  if (!html.includes("/js/login-stray-text-cleaner.js")) {
    if (html.toLowerCase().includes("</body>")) {
      html = html.replace(/<\/body>/i, '<script src="/js/login-stray-text-cleaner.js"></script>\\n</body>');
    } else {
      html += '\\n<script src="/js/login-stray-text-cleaner.js"></script>\\n';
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

console.log("DONE - login stray text cleaned");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
