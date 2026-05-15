const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const cssDir = path.join(publicDir, "css");
const jsDir = path.join(publicDir, "js");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found");
  process.exit(1);
}
if (!fs.existsSync(cssDir)) fs.mkdirSync(cssDir, { recursive: true });
if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });

fs.writeFileSync(path.join(cssDir, "restore-public-rights-report-button.css"), `
body.login-page .rights-report-public-link,
body.login-page a[href*="rights-holder-report"],
body.login-page a[href*="rights"],
body.login-page a[href*="company-report"]{
  display:inline-flex !important;
  visibility:visible !important;
  opacity:1 !important;
  pointer-events:auto !important;
}

#public-rights-report-button{
  position:fixed !important;
  left:24px !important;
  bottom:28px !important;
  right:auto !important;
  top:auto !important;
  z-index:999998 !important;
  display:inline-flex !important;
  align-items:center !important;
  justify-content:center !important;
  gap:8px !important;
  min-width:220px !important;
  height:48px !important;
  padding:0 18px !important;
  border-radius:14px !important;
  background:#06b6d4 !important;
  color:#07313a !important;
  font-weight:800 !important;
  font-size:14px !important;
  text-decoration:none !important;
  white-space:nowrap !important;
}

body.login-page #product-logo-manager,
body.login-page #product-logo-manager-toggle,
body.login-page .product-logo-upload-box{
  display:none !important;
}
`, "utf8");

fs.writeFileSync(path.join(jsDir, "restore-public-rights-report-button.js"), `
(function(){
  function isLogin(){
    return location.pathname === "/" ||
           location.pathname.includes("login") ||
           document.body.innerText.includes("כניסה לחשבון") ||
           document.body.innerText.includes("Login");
  }

  function restore(){
    if (!isLogin()) return;

    document.body.classList.add("login-page");

    document.querySelectorAll("#product-logo-manager, .product-logo-upload-box").forEach(function(el){
      el.remove();
    });

    var btn =
      document.querySelector(".rights-report-public-link") ||
      document.querySelector("a[href*='rights-holder-report']") ||
      document.querySelector("a[href*='company-report']");

    if (!btn) {
      btn = document.createElement("a");
      btn.href = "/rights-holder-report";
      btn.textContent = "דיווח זכויות / חברה";
      document.body.appendChild(btn);
    }

    btn.id = "public-rights-report-button";
    btn.classList.add("rights-report-public-link");
    if (!btn.textContent.trim()) btn.textContent = "דיווח זכויות / חברה";
    btn.style.display = "inline-flex";
    btn.style.visibility = "visible";
    btn.style.opacity = "1";
    btn.style.pointerEvents = "auto";
  }

  window.addEventListener("DOMContentLoaded", restore);
  window.addEventListener("load", restore);
  setTimeout(restore, 300);
  setTimeout(restore, 1000);
})();
`, "utf8");

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;
  const name = path.basename(filePath).toLowerCase();

  const isPublic =
    name.includes("login") ||
    name.includes("index") ||
    html.includes("admin@test.com") ||
    html.includes("Digital Downloads Platform") ||
    html.includes("כניסה לחשבון");

  if (!isPublic) return;

  html = html.replace(/<link rel="stylesheet" href="\/css\/login-page-layout-final-fix\.css">\s*/gi, "");
  html = html.replace(/<script src="\/js\/login-page-layout-final-fix\.js"><\/script>\s*/gi, "");

  if (!html.includes("/css/restore-public-rights-report-button.css")) {
    html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/restore-public-rights-report-button.css">\\n</head>');
  }

  if (!html.includes("/js/restore-public-rights-report-button.js")) {
    html = html.replace(/<\/body>/i, '<script src="/js/restore-public-rights-report-button.js"></script>\\n</body>');
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Updated:", filePath);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(function(item){
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html")) patchHtml(full);
  });
}

walk(publicDir);
console.log("DONE - public rights/company report button restored");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
