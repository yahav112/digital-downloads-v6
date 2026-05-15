const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");
const cssDir = path.join(publicDir, "css");

if (!fs.existsSync(publicDir) || !fs.existsSync(jsDir)) {
  console.log("ERROR: public/js folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}

if (!fs.existsSync(cssDir)) fs.mkdirSync(cssDir, { recursive: true });

const fixJsPath = path.join(jsDir, "product-logo-menu-position-fix.js");
const fixCssPath = path.join(cssDir, "product-logo-menu-position-fix.css");

const fixJs = `
(function(){
  function isAdmin(){
    return location.pathname.includes("/admin");
  }

  function findLogsItem(){
    const items = Array.from(document.querySelectorAll("a, button, div, li, span"));
    return items.find(el => {
      const t = (el.innerText || el.textContent || "").trim();
      return t === "לוגים" || t === "Logs";
    });
  }

  function moveLogoButton(){
    if (!isAdmin()) {
      document.querySelectorAll("#product-logo-manager").forEach(el => el.remove());
      return;
    }

    const manager = document.getElementById("product-logo-manager");
    if (!manager) return;

    const logs = findLogsItem();
    if (!logs) return;

    let menuItem = logs.closest("a, button, li, .menu-item, [class*='item'], [class*='nav']");
    if (!menuItem) menuItem = logs;

    const parent = menuItem.parentElement;
    if (!parent) return;

    manager.classList.add("product-logo-menu-item-fixed");

    if (manager.parentElement !== parent || manager.previousElementSibling !== menuItem) {
      parent.insertBefore(manager, menuItem.nextSibling);
    }

    const btn = manager.querySelector("#product-logo-manager-toggle");
    if (btn) {
      btn.innerHTML = "🖼️ <span>לוגו מוצר</span>";
    }
  }

  window.addEventListener("DOMContentLoaded", function(){
    setTimeout(moveLogoButton, 300);
    setTimeout(moveLogoButton, 1000);
    setTimeout(moveLogoButton, 2000);
  });

  window.addEventListener("load", function(){
    setTimeout(moveLogoButton, 300);
    setTimeout(moveLogoButton, 1000);
    setTimeout(moveLogoButton, 2000);
  });

  const obs = new MutationObserver(function(){
    clearTimeout(window.__productLogoMoveTimer);
    window.__productLogoMoveTimer = setTimeout(moveLogoButton, 250);
  });

  function start(){
    if (!document.body || window.__productLogoMoveStarted) return;
    window.__productLogoMoveStarted = true;
    obs.observe(document.body, { childList:true, subtree:true });
  }

  start();
  window.addEventListener("DOMContentLoaded", start);
  window.addEventListener("load", start);
})();
`;

const fixCss = `
/* Product Logo button: force it to behave like a normal admin menu item */

#product-logo-manager.product-logo-menu-item-fixed{
  position: static !important;
  left: auto !important;
  right: auto !important;
  top: auto !important;
  bottom: auto !important;
  z-index: auto !important;

  width: 100% !important;
  margin: 6px 0 !important;
  padding: 0 !important;
  box-sizing: border-box !important;
  direction: rtl !important;
}

#product-logo-manager.product-logo-menu-item-fixed #product-logo-manager-toggle{
  width: 100% !important;
  min-height: 42px !important;
  padding: 10px 14px !important;

  border: 0 !important;
  border-radius: 12px !important;

  background: transparent !important;
  color: inherit !important;

  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  gap: 10px !important;

  text-align: right !important;
  font-weight: 700 !important;
  cursor: pointer !important;
}

#product-logo-manager.product-logo-menu-item-fixed #product-logo-manager-toggle:hover{
  background: rgba(255,255,255,.08) !important;
}

#product-logo-manager.product-logo-menu-item-fixed #product-logo-manager-box{
  width: 100% !important;
  margin: 8px 0 10px 0 !important;
  padding: 12px !important;
  border-radius: 14px !important;
  background: rgba(15,20,35,.96) !important;
  border: 1px solid rgba(255,255,255,.15) !important;
  color: white !important;
  box-sizing: border-box !important;
}

#product-logo-manager:not(.product-logo-menu-item-fixed){
  display: none !important;
}
`;

fs.writeFileSync(fixJsPath, fixJs, "utf8");
fs.writeFileSync(fixCssPath, fixCss, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  if (!html.includes("/css/product-logo-menu-position-fix.css")) {
    if (html.toLowerCase().includes("</head>")) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/product-logo-menu-position-fix.css">\\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/css/product-logo-menu-position-fix.css">\\n' + html;
    }
  }

  if (!html.includes("/js/product-logo-menu-position-fix.js")) {
    if (html.toLowerCase().includes("</body>")) {
      html = html.replace(/<\/body>/i, '<script src="/js/product-logo-menu-position-fix.js"></script>\\n</body>');
    } else {
      html += '\\n<script src="/js/product-logo-menu-position-fix.js"></script>\\n';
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

console.log("DONE - Product Logo button moved next to Logs");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
