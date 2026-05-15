const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}

const css = `
/* RESTORE COPYRIGHT / COMPANY REPORT BUTTON ONLY */

/* מחזיר את הכפתור שנעלם ונשאר ממנו רק עיגול */
.rights-report-public-link,
a.rights-report-public-link,
.sidebar .rights-report-public-link,
.sidebar a[href*="rights-holder-report"],
.sidebar a[href*="report"],
aside a[href*="rights-holder-report"],
aside a[href*="report"] {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  gap: 10px !important;

  width: 100% !important;
  min-width: 160px !important;
  min-height: 44px !important;
  height: 44px !important;

  padding: 10px 14px !important;
  margin: 6px 0 !important;

  border-radius: 12px !important;
  box-sizing: border-box !important;

  position: relative !important;
  left: auto !important;
  right: auto !important;
  top: auto !important;
  bottom: auto !important;
  transform: none !important;

  opacity: 1 !important;
  visibility: visible !important;
  overflow: visible !important;
  white-space: nowrap !important;

  color: inherit !important;
  text-decoration: none !important;
  z-index: 50 !important;
}

/* אם נשאר רק אייקון/עיגול — מאפשר לטקסט להופיע */
.rights-report-public-link span,
.sidebar a[href*="rights-holder-report"] span,
.sidebar a[href*="report"] span,
aside a[href*="rights-holder-report"] span,
aside a[href*="report"] span {
  display: inline !important;
  opacity: 1 !important;
  visibility: visible !important;
  width: auto !important;
  height: auto !important;
  overflow: visible !important;
  font-size: inherit !important;
  color: inherit !important;
}

/* לא לתת לסיידבר לחתוך את הכפתור */
.sidebar,
aside,
nav {
  overflow: visible !important;
}
`;

const cssPath = path.join(publicDir, "restore-copyright-report-button.css");
fs.writeFileSync(cssPath, css, "utf8");

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  if (!html.includes("/restore-copyright-report-button.css")) {
    if (html.toLowerCase().includes("</head>")) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/restore-copyright-report-button.css">\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/restore-copyright-report-button.css">\n' + html;
    }
  }

  // מחזיר טקסט אם הקישור קיים אבל נשאר ריק/עיגול בלבד
  html = html.replace(/(<a[^>]*(?:rights-holder-report|report)[^>]*>)(\s*(?:<[^>]+>\s*<\/[^>]+>\s*)*)(<\/a>)/gi, function(match, open, middle, close) {
    if (/דיווח|Report|Send Report|זכויות|חברות/.test(match)) return match;
    return open + middle + '<span>דיווח זכויות / חברה</span>' + close;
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

    if (stat.isDirectory()) {
      walk(full);
    } else if (item.toLowerCase().endsWith(".html")) {
      patchHtml(full);
    }
  });
}

walk(publicDir);

console.log("DONE - copyright/company report button restored");
