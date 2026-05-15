const fs = require("fs");
const path = require("path");

const file = path.join(process.cwd(), "public", "js", "language.js");

if (!fs.existsSync(file)) {
  console.log("ERROR: language.js not found");
  process.exit(1);
}

let data = fs.readFileSync(file, "utf8");

const patterns = [
  /document\.body\.append\(\s*["'`]\\n\s*["'`]\s*\)\s*;?/g,
  /document\.body\.appendChild\(\s*document\.createTextNode\(\s*["'`]\\n\s*["'`]\s*\)\s*\)\s*;?/g,
  /body\.append\(\s*["'`]\\n\s*["'`]\s*\)\s*;?/g,
  /body\.appendChild\(\s*document\.createTextNode\(\s*["'`]\\n\s*["'`]\s*\)\s*\)\s*;?/g
];

patterns.forEach((p) => {
  data = data.replace(p, "");
});

fs.writeFileSync(file, data, "utf8");

console.log("DONE - language.js cleaned successfully");
