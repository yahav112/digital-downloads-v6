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

const cssPath = path.join(cssDir, "login-page-layout-final-fix.css");
const jsPath = path.join(jsDir, "login-page-layout-final-fix.js");

const css = `
body.login-page #product-logo-manager,
body.login-page #product-logo-manager-toggle,
body.login-page .product-logo-upload-box,
body.login-page .rights-report-public-link,
body.login-page a[href*="rights-holder-report"]{
  display:none !important;
  visibility:hidden !important;
  opacity:0 !important;
  pointer-events:none !important;
}

body.login-page #language-switcher{
  position:fixed !important;
  right:24px !important;
  left:auto !important;
  bottom:28px !important;
  top:auto !important;
  z-index:999999 !important;
  display:flex !important;
  gap:8px !important;
  direction:ltr !important;
  background:rgba(15,20,35,.75) !important;
  border:1px solid rgba(255,255,255,.12) !important;
  border-radius:14px !important;
  padding:8px !important;
}

body.login-page #language-switcher button{
  min-width:76px !important;
  height:34px !important;
  border:0 !important;
  border-radius:999px !important;
  background:#fff !important;
  color:#111 !important;
  font-size:13px !important;
  font-weight:700 !important;
  cursor:pointer !important;
  white-space:nowrap !important;
}
`;

const js = `
(function(){
  function markLoginPage(){
    const isLogin =
      location.pathname === "/" ||
      location.pathname.includes("login") ||
      document.title.toLowerCase().includes("login") ||
      document.body.innerText.includes("כניסה לחשבון") ||
      document.body.innerText.includes("Login");

    if (!isLogin) return;

    document.body.classList.add("login-page");

    document.querySelectorAll("#product-logo-manager, .product-logo-upload-box").forEach(function(el){
      el.remove();
    });

    document.querySelectorAll(".rights-report-public-link, a[href*='rights-holder-report']").forEach(function(el){
      el.remove();
    });

    const lang = document.getElementById("language-switcher");
    if (lang) {
      lang.style.position = "fixed";
      lang.style.right = "24px";
      lang.style.left = "auto";
      lang.style.bottom = "28px";
      lang.style.top = "auto";
      lang.style.zIndex = "999999";
      lang.style.display = "flex";
      lang.style.gap = "8px";
      lang.style.direction = "ltr";
    }
  }

  window.addEventListener("DOMContentLoaded", markLoginPage);
  window.addEventListener("load", markLoginPage);
  setTimeout(markLoginPage, 300);
  setTimeout(markLoginPage, 1000);
})();
`;

fs.writeFileSync(cssPath, css, "utf8");
fs.writeFileSync(jsPath, js, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  const name = path.basename(filePath).toLowerCase();
  const looksLogin =
    name.includes("login") ||
    html.includes("admin@test.com") ||
    html.includes("Digital Downloads Platform") ||
    html.includes("כניסה לחשבון");

  if (!looksLogin) return;

  if (!html.includes("/css/login-page-layout-final-fix.css")) {
    if (html.toLowerCase().includes("</head>")) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/login-page-layout-final-fix.css">\\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/css/login-page-layout-final-fix.css">\\n' + html;
    }
  }

  if (!html.includes("/js/login-page-layout-final-fix.js")) {
    if (html.toLowerCase().includes("</body>")) {
      html = html.replace(/<\/body>/i, '<script src="/js/login-page-layout-final-fix.js"></script>\\n</body>');
    } else {
      html += '\\n<script src="/js/login-page-layout-final-fix.js"></script>\\n';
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

console.log("DONE - login page layout fixed");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
