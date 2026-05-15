const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;
  const lower = filePath.toLowerCase();

  const isRegister =
    lower.includes("register") ||
    lower.includes("signup") ||
    content.includes("יצירת חשבון חדש") ||
    content.includes("הרשמה להורדות דיגיטליות");

  const isRights =
    lower.includes("rights-holder-report") ||
    lower.includes("copyright") ||
    content.includes("טופס זה מיועד לבעלי זכויות יוצרים") ||
    content.includes("שם החברה");

  if (isRegister && !isRights) {
    content = content.replaceAll("שלח דיווח רשמי", "הרשמה לאתר");
    content = content.replaceAll("תשלח דיווח רשמי", "הרשמה לאתר");
    content = content.replaceAll("Submit Official Report", "Register");
  }

  if (isRights) {
    content = content.replaceAll("הרשמה לאתר", "שלח דיווח רשמי");
    content = content.replaceAll("Register", "Submit Official Report");
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log("FIXED:", filePath);
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;

  for (const item of fs.readdirSync(dir)) {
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
  }
}

walk(path.join(root, "public"));
walk(path.join(root, "src"));

console.log("DONE");
console.log("Register page button = הרשמה לאתר");
console.log("Rights report page button = שלח דיווח רשמי");
