const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const cssFile = path.join(publicDir, "css", "language-switcher-sidebar-fix.css");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  html = html.replace(/\s*<link\s+rel=["']stylesheet["']\s+href=["']\/css\/language-switcher-sidebar-fix\.css["']\s*\/?>\s*/gi, "\n");

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Cleaned:", filePath);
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

if (fs.existsSync(cssFile)) {
  try {
    fs.renameSync(cssFile, cssFile + ".disabled");
    console.log("Disabled:", cssFile + ".disabled");
  } catch (e) {
    console.log("Could not disable CSS file:", e.message);
  }
}

console.log("DONE - bad sidebar/language CSS removed.");
