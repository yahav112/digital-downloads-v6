const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

function isRightsReportFile(filePath, content) {
  const lower = filePath.toLowerCase();
  return (
    lower.includes("rights") ||
    lower.includes("copyright") ||
    content.includes("זכויות יוצרים") ||
    content.includes("בעלי זכויות") ||
    content.includes("rights-holder") ||
    content.includes("copyright")
  );
}

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;

  if (!isRightsReportFile(filePath, content)) return;

  // מחזיר רק בדפי/קבצי זכויות יוצרים את הכפתור לטקסט הנכון
  content = content.replaceAll("הרשמה לאתר", "שלח דיווח רשמי");
  content = content.replaceAll("Register", "Submit Official Report");

  // תיקון אם הטקסט יושב בתוך value של input/button
  content = content.replace(/value=["']הרשמה לאתר["']/g, 'value="שלח דיווח רשמי"');
  content = content.replace(/value=["']Register["']/g, 'value="Submit Official Report"');

  // תיקון אם JS משנה את הטקסט אחרי טעינה
  content = content.replace(/textContent\s*=\s*["']הרשמה לאתר["']/g, 'textContent = "שלח דיווח רשמי"');
  content = content.replace(/innerText\s*=\s*["']הרשמה לאתר["']/g, 'innerText = "שלח דיווח רשמי"');
  content = content.replace(/innerHTML\s*=\s*["']הרשמה לאתר["']/g, 'innerHTML = "שלח דיווח רשמי"');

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

console.log("DONE - rights report button text restored");
