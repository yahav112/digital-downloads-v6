const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

if (!fs.existsSync(publicDir)) {
  console.log("לא נמצאה תיקיית public");
  process.exit(1);
}

const refs = [
  "/js/language.js",
  "/js/auto-interface-language.js",
  "/js/login-translation-force.js"
];

function cleanFile(filePath) {
  let html = fs.readFileSync(filePath, "utf8");

  refs.forEach(ref => {
    html = html.split('<script src="' + ref + '"></script>').join("");
    html = html.split("<script src='" + ref + "'></script>").join("");
  });

  html = html.replace(/"\\\\n "/g, "");
  html = html.replace(/\\\\n/g, "");

  fs.writeFileSync(filePath, html, "utf8");
  console.log("תוקן:", filePath);
}

function walk(dir) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
    } else if (file.endsWith(".html")) {
      cleanFile(full);
    }
  });
}

walk(publicDir);

console.log("");
console.log("DONE");
console.log("Ctrl + C");
console.log("npm start");
console.log("Ctrl + F5");
