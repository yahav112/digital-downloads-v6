const fs = require("fs");
const path = require("path");

const target = path.join(process.cwd(), "public", "js", "language.js");

if (!fs.existsSync(target)) {
  console.log("language.js not found");
  process.exit(1);
}

let content = fs.readFileSync(target, "utf8");

// remove annoying "\n " text node additions
content = content.replace(/document\.body\.append\(\s*["'`]\\n\s*["'`]\s*\)\s*;?/g, "");
content = content.replace(/appendChild\s*\(\s*document\.createTextNode\(\s*["'`]\\n\s*["'`]\s*\)\s*\)\s*;?/g, "");

fs.writeFileSync(target, content, "utf8");

console.log("DONE - removed newline artifact");
