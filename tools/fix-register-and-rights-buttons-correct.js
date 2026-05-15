const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

function isRightsFile(filePath, content) {
  const lower = filePath.toLowerCase();
  return (
    lower.includes("rights") ||
    lower.includes("copyright") ||
    lower.includes("rights-holder-report") ||
    content.includes("זכויות יוצרים") ||
    content.includes("בעלי זכויות") ||
    content.includes("דיווח חברה") ||
    content.includes("rights-holder") ||
    content.includes("copyright")
  );
}

function isRegisterFile(filePath, content) {
  const lower = filePath.toLowerCase();
  return (
    lower.includes("register") ||
    lower.includes("signup") ||
    content.includes("יצירת חשבון") ||
    content.includes("תמונת פרופיל") ||
    content.includes("כבר יש לך חשבון")
  );
}

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;

  if (isRightsFile(filePath, content)) {
    content = content.replaceAll("הרשמה לאתר", "שלח דיווח רשמי");
    content = content.replaceAll("Register", "Submit Official Report");
  } else if (isRegisterFile(filePath, content)) {
    content = content.replaceAll("שלח דיווח רשמי", "הרשמה לאתר");
    content = content.replaceAll("Submit Official Report", "Register");
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log("FIXED:", filePath);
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

walk(path.join(root, "public"));
walk(path.join(root, "src"));

console.log("DONE - register and rights report buttons fixed correctly");
