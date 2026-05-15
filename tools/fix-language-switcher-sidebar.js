const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const cssDir = path.join(publicDir, "css");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}

if (!fs.existsSync(cssDir)) {
  fs.mkdirSync(cssDir, { recursive: true });
}

const cssPath = path.join(cssDir, "language-switcher-sidebar-fix.css");

const css = `
#language-switcher {
  position: fixed !important;
  left: 20px !important;
  bottom: 20px !important;
  right: auto !important;
  top: auto !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 10px !important;
  z-index: 999999 !important;
  width: auto !important;
  height: auto !important;
  padding: 10px !important;
  border-radius: 14px !important;
  background: rgba(15,20,35,0.96) !important;
  border: 1px solid rgba(255,255,255,0.10) !important;
  transform: none !important;
  overflow: visible !important;
  direction: ltr !important;
}

#language-switcher button {
  min-width: 105px !important;
  height: 40px !important;
  padding: 0 16px !important;
  border: 0 !important;
  border-radius: 999px !important;
  background: #ffffff !important;
  color: #111111 !important;
  font-size: 15px !important;
  font-weight: 700 !important;
  line-height: 40px !important;
  text-align: center !important;
  cursor: pointer !important;
  box-shadow: none !important;
}

.sidebar,
aside,
nav {
  overflow: visible !important;
}

.rights-report-public-link,
a[data-lang*="rights"],
a[href*="rights-holder-report"],
a[href*="report"] {
  display: flex !important;
  align-items: center !important;
  visibility: visible !important;
  opacity: 1 !important;
  position: relative !important;
  z-index: 20 !important;
}

body::before,
body::after {
  content: none !important;
}

body {
  overflow-x: hidden !important;
}
`;

fs.writeFileSync(cssPath, css, "utf8");

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  if (!html.includes("/css/language-switcher-sidebar-fix.css")) {
    if (html.toLowerCase().includes("</head>")) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/language-switcher-sidebar-fix.css">\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/css/language-switcher-sidebar-fix.css">\n' + html;
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Updated:", filePath);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html")) patchHtml(full);
  });
}

walk(publicDir);
console.log("DONE - language buttons and sidebar fixed");
