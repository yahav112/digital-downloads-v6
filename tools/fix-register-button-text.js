const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

function patchText(content) {
  return content
    .replaceAll("שלח דיווח רשמי", "הרשמה לאתר")
    .replaceAll("Send Official Report", "Register")
    .replaceAll("Submit Official Report", "Register")
    .replaceAll("שליחת דיווח", "יצירת חשבון חדש");
}

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;

  content = patchText(content);

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log("UPDATED:", filePath);
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;

  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      if (!["node_modules", ".git", "dist", "build"].includes(item)) {
        walk(full);
      }
    } else {
      const lower = item.toLowerCase();
      if (
        lower.endsWith(".html") ||
        lower.endsWith(".js") ||
        lower.endsWith(".jsx") ||
        lower.endsWith(".ts") ||
        lower.endsWith(".tsx")
      ) {
        patchFile(full);
      }
    }
  });
}

walk(path.join(root, "src"));
walk(path.join(root, "public"));

console.log("DONE - register button text fixed");
console.log("Now commit and push to GitHub Desktop so Vercel updates.");
