const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const cssDir = path.join(publicDir, "css");

if (!fs.existsSync(publicDir)) {
  console.log("public folder not found");
  process.exit(1);
}

if (!fs.existsSync(cssDir)) {
  fs.mkdirSync(cssDir, { recursive: true });
}

const css = `
/* Remove broken floating texts in corners */

html,
body{
  overflow-x:hidden !important;
}

body *{
  box-sizing:border-box !important;
}

/* Hide broken floating rtl/ltr text artifacts */
body > span:empty,
body > div:empty{
  display:none !important;
}

div[style*="position: absolute"],
span[style*="position: absolute"]{
  max-width:100% !important;
}

/* remove tiny broken text objects in corners */
body > div,
body > span{
  word-break:break-word !important;
}

.floating-text,
.absolute-text,
.broken-text,
.debug-text{
  display:none !important;
}

/* Prevent clipped language fragments */
h1,h2,h3,h4,h5,h6,p,span,div,label,a{
  overflow:visible !important;
  text-overflow:unset !important;
  white-space:normal !important;
}
`;

const cssPath = path.join(cssDir, "remove-broken-corner-text.css");
fs.writeFileSync(cssPath, css, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  if (!html.includes("/css/remove-broken-corner-text.css")) {
    if (html.includes("</head>")) {
      html = html.replace(
        "</head>",
        '<link rel="stylesheet" href="/css/remove-broken-corner-text.css">\\n</head>'
      );
    } else {
      html = '<link rel="stylesheet" href="/css/remove-broken-corner-text.css">\\n' + html;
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

    if (stat.isDirectory()) {
      walk(full);
    } else if (item.toLowerCase().endsWith(".html")) {
      patchHtml(full);
    }
  });
}

walk(publicDir);

console.log("DONE");
console.log("Restart site: Ctrl + C -> npm start -> Ctrl + F5");
