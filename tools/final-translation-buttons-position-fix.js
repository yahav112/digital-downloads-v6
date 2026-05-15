const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "public", "js", "safe-language-switcher.js");

if (!fs.existsSync(filePath)) {
  console.log("ERROR: safe-language-switcher.js not found");
  process.exit(1);
}

let content = fs.readFileSync(filePath, "utf8");

content = content.replace(
  'box.style.bottom = "18px";',
  'box.style.bottom = "140px";'
);

content = content.replace(
  'box.style.bottom = "90px";',
  'box.style.bottom = "140px";'
);

content = content.replace(
  'box.style.right = "18px";',
  'box.style.right = "25px";'
);

fs.writeFileSync(filePath, content, "utf8");

console.log("DONE - translation buttons moved to final safe position");
