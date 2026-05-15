
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const translations = {
  "הורדות דיגיטליות": "Digital Downloads",
  "סיכום כללי של המערכת": "System Overview",
  "פעילות אחרונה": "Recent Activity",
  "כניסה מוצלחת": "Successful Login",
  "כניסה לחשבון": "Login",
  "תשלומים ממתינים": "Pending Payments",
  "משתמשים": "Users",
  "תשלומים": "Payments",
  "מוצרים": "Products",
  "דוחות": "Reports",
  "דוחות כספיים": "Financial Reports",
  "זכויות יוצרים": "Copyright",
  "דיווחי חברות": "Company Reports",
  "לוגים": "Logs",
  "לוח בקרה": "Dashboard",
  "ניהול": "Management",
  "מערכת": "System",
  "מנהל ראשי": "Administrator",
  "ממתין": "Pending",
  "שולם": "Paid",
  "לא שולם": "Unpaid"
};

const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");

if (!fs.existsSync(jsDir)) {
  fs.mkdirSync(jsDir, { recursive: true });
}

const patchFile = path.join(jsDir, "english-full-fix.js");

const patchContent = `
(function(){
  const translations = ${JSON.stringify(translations, null, 2)};

  function isEnglishMode(){
    const lang =
      localStorage.getItem("site_lang") ||
      localStorage.getItem("language") ||
      localStorage.getItem("lang") ||
      "";

    return (
      String(lang).toLowerCase().includes("en") ||
      document.documentElement.lang === "en" ||
      document.documentElement.dir === "ltr"
    );
  }

  function replaceText(node){
    if (!node || !node.textContent) return;

    const text = node.textContent.trim();

    if (translations[text]) {
      node.textContent = translations[text];
    }

    Object.keys(translations).forEach(function(key){
      if (text.includes(key)) {
        node.textContent = text.replaceAll(key, translations[key]);
      }
    });
  }

  function translatePage(){
    if (!isEnglishMode()) return;

    document.querySelectorAll("body *").forEach(function(el){
      if (
        el.children.length === 0 &&
        el.textContent &&
        el.textContent.trim().length > 0
      ) {
        replaceText(el);
      }
    });

    if (document.title.includes("פאנל מנהל")) {
      document.title = document.title.replace("פאנל מנהל", "Admin Panel");
    }

    if (document.title.includes("כניסה")) {
      document.title = document.title.replace("כניסה", "Login");
    }
  }

  window.addEventListener("DOMContentLoaded", translatePage);
  window.addEventListener("load", translatePage);

  setTimeout(translatePage, 300);
  setTimeout(translatePage, 1000);
  setInterval(translatePage, 2000);
})();
`;

fs.writeFileSync(patchFile, patchContent, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");

  if (!html.includes("english-full-fix.js")) {
    html = html.replace(
      /<\/body>/i,
      '<script src="/js/english-full-fix.js"></script>\n</body>'
    );

    fs.writeFileSync(filePath, html, "utf8");
    console.log("Patched:", filePath);
  }
}

function walk(dir){
  fs.readdirSync(dir).forEach(function(item){
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
    } else if (item.toLowerCase().endsWith(".html")) {
      patchHtml(full);
    }
  });
}

walk(publicDir);

console.log("DONE - English translation fix installed");
