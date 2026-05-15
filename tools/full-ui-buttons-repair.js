const fs = require("fs");
const path = require("path");

const publicDir = path.join(__dirname, "..", "public");
const jsFile = path.join(publicDir, "js", "safe-language-switcher.js");

if (!fs.existsSync(jsFile)) {
  console.log("ERROR: safe-language-switcher.js not found");
  process.exit(1);
}

let js = fs.readFileSync(jsFile, "utf8");

js = js.replace(/box\.style\.bottom\s*=\s*"[^"]+";/g, 'box.style.bottom = "150px";');
js = js.replace(/box\.style\.right\s*=\s*"[^"]+";/g, 'box.style.right = "25px";');

if (!js.includes("pointerEvents")) {
  js = js.replace(
    'box.style.direction = "ltr";',
    'box.style.direction = "ltr";\n    box.style.pointerEvents = "auto";'
  );
}

fs.writeFileSync(jsFile, js, "utf8");

function walk(dir) {
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
      return;
    }

    if (!item.toLowerCase().endsWith(".html")) return;

    let html = fs.readFileSync(full, "utf8");
    const original = html;

    html = html.replace(/"\\\\n "/g, "");
    html = html.replace(/\\\\n/g, "");
    html = html.replace(/יציאה\s*מהחשבון/g, "יציאה");

    if (html !== original) {
      fs.writeFileSync(full, html, "utf8");
      console.log("Fixed:", full);
    }
  });
}

walk(publicDir);

console.log("DONE - repaired translation buttons and report button");
