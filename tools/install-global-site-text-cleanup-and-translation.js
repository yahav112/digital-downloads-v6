const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");
const cssDir = path.join(publicDir, "css");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}
if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });
if (!fs.existsSync(cssDir)) fs.mkdirSync(cssDir, { recursive: true });

const jsPath = path.join(jsDir, "global-site-text-cleanup-and-translation.js");
const cssPath = path.join(cssDir, "global-site-text-cleanup-and-translation.css");

const js = `
(function(){
  const heToEn = {
    "הורדות דיגיטליות":"Digital Downloads",
    "פלטפורמת הורדות דיגיטליות":"Digital Downloads Platform",
    "פאנל מנהל":"Admin Panel",
    "כניסה לחשבון":"Login",
    "כניסה":"Login",
    "הרשמה עכשיו":"Register now",
    "הרשמה":"Register",
    "אין לך חשבון?":"No account?",
    "כתובת אימייל":"Email address",
    "סיסמה":"Password",
    "לוח בקרה":"Dashboard",
    "סקירה כללית":"Overview",
    "סיכום כללי של המערכת":"System overview",
    "ניהול":"Management",
    "מערכת":"System",
    "פעילות אחרונה":"Recent activity",
    "כניסה מוצלחת":"Successful login",
    "כניסה נכשלה":"Login failed",
    "משתמשים":"Users",
    "סה״כ משתמשים":"Total users",
    "סהכ משתמשים":"Total users",
    "סה\\\"כ משתמשים":"Total users",
    "תשלומים ממתינים":"Pending payments",
    "ממתינים לאישור":"Pending approval",
    "תשלומים":"Payments",
    "ממתינים":"Pending",
    "ממתין":"Pending",
    "סה״כ מוצרים":"Total products",
    "סהכ מוצרים":"Total products",
    "סה\\\"כ מוצרים":"Total products",
    "מוצרים":"Products",
    "דוחות כספיים":"Financial reports",
    "דיווחי חברות":"Company reports",
    "זכויות יוצרים":"Copyright",
    "דיווחים":"Reports",
    "דוחות":"Reports",
    "לוגים":"Logs",
    "שליחת דיווח":"Send report",
    "שלח דיווח רשמי":"Submit official report",
    "שלח דיווח":"Send report",
    "נתקלת בבעיה? שלח דיווח":"Found a problem? Send a report",
    "סוג הדיווח":"Report type",
    "תיאור הדיווח":"Report description",
    "שם החברה":"Company name",
    "שם הנציג":"Representative name",
    "אימייל עסקי":"Business email",
    "שם המוצר":"Product name",
    "קישור למוצר באתר":"Product link on site",
    "חתימה / שם מלא":"Signature / Full name",
    "דיווח זכויות / חברה":"Rights / Company report",
    "מנהל ראשי":"Administrator",
    "מנהל":"Manager",
    "משתמש":"User",
    "מאושר":"Approved",
    "מאושרים":"Approved",
    "חסומים":"Blocked",
    "חדש":"New",
    "חדשים":"New",
    "טופל":"Resolved",
    "נדחה":"Rejected",
    "הכל":"All",
    "חיפוש":"Search",
    "שולם":"Paid",
    "לא שולם":"Unpaid",
    "סכום":"Amount",
    "תאריך":"Date",
    "סטטוס":"Status",
    "עדכון":"Update",
    "עדכן":"Update",
    "מחק":"Delete",
    "פעולות":"Actions",
    "הרשאה":"Role",
    "תפקיד":"Role",
    "עסקאות":"Transactions",
    "כל העסקאות":"All transactions",
    "סה״כ הכנסות":"Total revenue",
    "סהכ הכנסות":"Total revenue",
    "הכנסות":"Revenue",
    "עסקאות מלאות":"Completed transactions",
    "אושרו":"Approved",
    "נכשל":"Failed",
    "בוטל":"Cancelled",
    "פרטי תשלום":"Payment details",
    "מוצר בדיקה":"Test product",
    "תוכנה":"Software",
    "קובץ לבדיקה":"Test file",
    "רכוש עכשיו":"Buy now",
    "יציאה":"Logout",
    "לוגו מוצר":"Product logo"
  };

  const enToHe = {};
  Object.keys(heToEn).forEach(function(he){ enToHe[heToEn[he]] = he; });

  function currentLang(){
    const raw = localStorage.getItem("site_lang") || localStorage.getItem("language") || localStorage.getItem("lang") || document.documentElement.lang || "he";
    return String(raw).toLowerCase().includes("en") ? "en" : "he";
  }

  function isBrokenText(t){
    if (!t) return false;
    t = String(t).trim();
    if (t === "\\\\n" || t === "n\\\\" || t === "\\\\n\\\\n" || t === "\\\\n\\\\n\\\\n") return true;
    if (t === "\\\\ח" || t === "ח\\\\" || t === "\\\\חחח" || t === "\\\\ח\\\\ח\\\\ח" || t === "\\\\חוח") return true;
    if (t.length <= 14 && /[\\\\/]/.test(t) && /[א-ת]/.test(t)) return true;
    return false;
  }

  function translateString(text){
    if (!text) return text;
    let out = String(text);
    const map = currentLang() === "en" ? heToEn : enToHe;

    Object.keys(map).sort(function(a,b){ return b.length - a.length; }).forEach(function(key){
      out = out.split(key).join(map[key]);
    });

    if (currentLang() === "en") {
      out = out.replace(/סה[״"']?כ\\s+Users/g, "Total users");
      out = out.replace(/סה[״"']?כ\\s+Products/g, "Total products");
      out = out.replace(/Pending\\s+לאישור/g, "Pending approval");
      out = out.replace(/נתקלת בבעיה\\?\\s+Send report/gi, "Found a problem? Send a report");
      out = out.replace(/Send report\\s+נתקלת בבעיה\\?/gi, "Found a problem? Send a report");
    }
    return out;
  }

  function skip(el){
    if (!el) return true;
    if (el.closest("#language-switcher")) return true;
    if (el.tagName && ["SCRIPT","STYLE","TEXTAREA","INPUT","SELECT","OPTION","CODE","PRE"].includes(el.tagName)) return true;
    return false;
  }

  function cleanBrokenNodes(){
    Array.from(document.body.childNodes).forEach(function(node){
      if (node.nodeType === Node.TEXT_NODE && isBrokenText(node.nodeValue)) node.remove();
    });

    document.querySelectorAll("body *").forEach(function(el){
      if (skip(el)) return;
      if (el.querySelector("input,button,a,form,select,textarea,img,svg")) return;
      const t = (el.textContent || "").trim();
      if (isBrokenText(t)) el.remove();
    });
  }

  function translateTextNodes(){
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function(node){
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (skip(node.parentElement)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function(node){
      const oldText = node.nodeValue;
      if (isBrokenText(oldText)) { node.remove(); return; }
      const newText = translateString(oldText);
      if (newText !== oldText) node.nodeValue = newText;
    });
  }

  function translateAttributes(){
    document.querySelectorAll("[placeholder], [title], [aria-label]").forEach(function(el){
      if (skip(el)) return;
      ["placeholder","title","aria-label"].forEach(function(attr){
        if (!el.hasAttribute(attr)) return;
        const val = el.getAttribute(attr);
        const fixed = translateString(val);
        if (fixed !== val) el.setAttribute(attr, fixed);
      });
    });
  }

  function run(){
    if (!document.body) return;
    document.documentElement.lang = currentLang();
    document.documentElement.dir = currentLang() === "en" ? "ltr" : "rtl";
    document.body.dir = document.documentElement.dir;
    cleanBrokenNodes();
    translateTextNodes();
    translateAttributes();
    document.title = translateString(document.title || "");
  }

  window.__globalSiteTextFixRun = run;
  window.addEventListener("DOMContentLoaded", run);
  window.addEventListener("load", run);
  setTimeout(run, 200);
  setTimeout(run, 800);
  setTimeout(run, 1600);
  setInterval(run, 1500);

  const observer = new MutationObserver(function(){
    clearTimeout(window.__globalSiteTextFixTimer);
    window.__globalSiteTextFixTimer = setTimeout(run, 200);
  });

  function startObserver(){
    if (!document.body || window.__globalSiteTextFixStarted) return;
    window.__globalSiteTextFixStarted = true;
    observer.observe(document.body, { childList:true, subtree:true, characterData:true });
  }

  startObserver();
  window.addEventListener("DOMContentLoaded", startObserver);
  window.addEventListener("load", startObserver);
})();
`;

const css = `
html, body{ overflow-x:hidden !important; }
.floating-text,.absolute-text,.broken-text,.debug-text,.rtl-debug,.language-fragment{
  display:none !important;
  visibility:hidden !important;
  opacity:0 !important;
  pointer-events:none !important;
}
`;

fs.writeFileSync(jsPath, js, "utf8");
fs.writeFileSync(cssPath, css, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  html = html.replace(/\s*<script src="\/js\/english-full-fix\.js"><\/script>\s*/gi, "\n");
  html = html.replace(/\s*<script src="\/js\/english-full-fix-v2\.js"><\/script>\s*/gi, "\n");
  html = html.replace(/\s*<script src="\/js\/admin-english-broken-text-cleaner\.js"><\/script>\s*/gi, "\n");
  html = html.replace(/\s*<script src="\/js\/rights-holder-report-broken-text-fix\.js"><\/script>\s*/gi, "\n");

  if (!html.includes("/css/global-site-text-cleanup-and-translation.css")) {
    html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/global-site-text-cleanup-and-translation.css">\\n</head>');
  }

  if (!html.includes("/js/global-site-text-cleanup-and-translation.js")) {
    html = html.replace(/<\/body>/i, '<script src="/js/global-site-text-cleanup-and-translation.js"></script>\\n</body>');
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Updated:", filePath);
  }
}

function walk(dir){
  fs.readdirSync(dir).forEach(function(item){
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html")) patchHtml(full);
  });
}

walk(publicDir);
console.log("DONE - global site text cleanup and translation installed");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
