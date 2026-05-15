const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "public", "js", "clean-full-language-switcher.js");

if (!fs.existsSync(filePath)) {
  console.log("ERROR: clean-full-language-switcher.js not found");
  process.exit(1);
}

let content = fs.readFileSync(filePath, "utf8");

content = content.replace(/box\.style\.left\s*=\s*["'][^"']*["'];/g, 'box.style.left = "auto";');

if (!/box\.style\.right\s*=/.test(content)) {
  content = content.replace(
    'box.style.left = "auto";',
    'box.style.left = "auto";\n    box.style.right = "20px";'
  );
} else {
  content = content.replace(/box\.style\.right\s*=\s*["'][^"']*["'];/g, 'box.style.right = "20px";');
}

content = content.replace(/box\.style\.direction\s*=\s*["'][^"']*["'];/g, 'box.style.direction = "rtl";');
content = content.replace(/box\.style\.bottom\s*=\s*["'][^"']*["'];/g, 'box.style.bottom = "70px";');

fs.writeFileSync(filePath, content, "utf8");

console.log("DONE - language buttons moved to right side");
console.log("Now restart: Ctrl + C, npm start, then Ctrl + F5");
