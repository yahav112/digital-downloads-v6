const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run this from C:\\digital-downloads");
  process.exit(1);
}

const cssPath = path.join(publicDir, "rights-report-form-fix.css");

const css = `
.rights-report-public-link,
a[href*="rights-holder-report"] {
  position: fixed !important;
  left: 24px !important;
  bottom: 105px !important;
  right: auto !important;
  top: auto !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  min-width: 260px !important;
  height: 56px !important;
  padding: 0 24px !important;
  border-radius: 18px !important;
  background: #06b6d4 !important;
  color: #07313a !important;
  font-weight: 800 !important;
  font-size: 18px !important;
  text-decoration: none !important;
  white-space: nowrap !important;
  opacity: 1 !important;
  visibility: visible !important;
  overflow: visible !important;
  transform: none !important;
  z-index: 99999 !important;
}

form,
.report-form,
.rights-form,
#rightsForm {
  box-sizing: border-box !important;
  max-width: 100% !important;
  overflow: visible !important;
}

#rightsForm button[type="submit"],
.rights-form button[type="submit"],
.report-form button[type="submit"],
form button[type="submit"] {
  position: relative !important;
  left: auto !important;
  right: auto !important;
  top: auto !important;
  bottom: auto !important;
  transform: none !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  max-width: 100% !important;
  min-height: 54px !important;
  height: auto !important;
  margin: 18px 0 0 0 !important;
  padding: 14px 22px !important;
  border: 0 !important;
  border-radius: 16px !important;
  background: #06b6d4 !important;
  color: #07313a !important;
  font-size: 17px !important;
  font-weight: 800 !important;
  text-align: center !important;
  white-space: nowrap !important;
  opacity: 1 !important;
  visibility: visible !important;
  overflow: visible !important;
  cursor: pointer !important;
}

#rightsForm input[type="checkbox"],
.rights-form input[type="checkbox"],
.report-form input[type="checkbox"] {
  appearance: auto !important;
  -webkit-appearance: checkbox !important;
  width: 16px !important;
  height: 16px !important;
  min-width: 16px !important;
  min-height: 16px !important;
  position: static !important;
  transform: none !important;
  border-radius: 3px !important;
  margin: 0 8px !important;
}

body {
  overflow-x: hidden !important;
}
`;

fs.writeFileSync(cssPath, css, "utf8");

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  if (!html.includes("/rights-report-form-fix.css")) {
    if (html.toLowerCase().includes("</head>")) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/rights-report-form-fix.css">\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/rights-report-form-fix.css">\n' + html;
    }
  }

  html = html.replace(/(<a[^>]*href=["'][^"']*rights-holder-report[^"']*["'][^>]*>)([\s\S]*?)(<\/a>)/gi, function(match, open, inside, close) {
    if (/דיווח|Report|זכויות|חברה/.test(match)) return match;
    return open + inside + '<span>דיווח זכויות / חברה</span>' + close;
  });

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

console.log("DONE - rights report form fixed");
