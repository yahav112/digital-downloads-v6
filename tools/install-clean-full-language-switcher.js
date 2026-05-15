const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}
if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });

const languageFile = path.join(jsDir, "clean-full-language-switcher.js");

const code = `
(function(){
  const en = {
    "הורדות דיגיטליות":"Digital Downloads",
    "פלטפורמת הורדות דיגיטליות":"Digital Downloads Platform",
    "חנות מוצרים":"Product Store",
    "הרכישות שלי":"My Purchases",
    "שלח דיווח":"Send Report",
    "הפרופיל שלי":"My Profile",
    "יציאה מהחשבון":"Logout",
    "יציאה":"Logout",
    "כניסה לחשבון":"Login",
    "התחברות":"Login",
    "הרשמה עכשיו":"Register",
    "הרשמה":"Register",
    "יצירת חשבון חדש":"Create New Account",
    "שם מלא":"Full Name",
    "כתובת אימייל":"Email Address",
    "אימייל":"Email",
    "סיסמה":"Password",
    "תמונת פרופיל":"Profile Picture",
    "בחר קובץ":"Choose File",
    "כבר יש לך חשבון?":"Already have an account?",
    "אין לך חשבון?":"No account?",
    "פאנל מנהל":"Admin Panel",
    "ניהול תשלומים":"Payment Management",
    "אישור ועדכון סטטוס תשלומים":"Approve and update payment status",
    "כל התשלומים":"All Payments",
    "משתמשים":"Users",
    "מוצרים":"Products",
    "תשלומים":"Payments",
    "דוחות כספיים":"Financial Reports",
    "דיווחי זכויות יוצרים":"Copyright Reports",
    "דיווחי חברות":"Company Reports",
    "דיווח זכויות / חברה":"Rights / Company Report",
    "זכויות יוצרים":"Copyright",
    "דוחות":"Reports",
    "דיווחים":"Reports",
    "לוגים":"Logs",
    "ממתינים":"Pending",
    "ממתין":"Pending",
    "שולם":"Paid",
    "לא שולם":"Unpaid",
    "מאושרים":"Approved",
    "מאושר":"Approved",
    "חדשים":"New",
    "חדש":"New",
    "טופל":"Resolved",
    "נדחה":"Rejected",
    "חסומים":"Blocked",
    "עומד ציבורי":"Public Pending",
    "הכל":"All",
    "חיפוש":"Search",
    "סכום":"Amount",
    "סטטוס":"Status",
    "תאריך":"Date",
    "עדכן":"Update",
    "מחק":"Delete",
    "הורדה":"Download",
    "קובץ להורדה":"Download File",
    "רכוש עכשיו":"Buy Now",
    "שלח דיווח רשמי":"Submit Official Report",
    "שלח":"Submit",
    "שם החברה":"Company Name",
    "שם הנציג":"Representative Name",
    "אימייל עסקי":"Business Email",
    "שם המוצר":"Product Name",
    "קובץ המוצר":"Product File",
    "קישור למוצר באתר":"Product Link",
    "קטגוריה":"Category",
    "תוכנה":"Software",
    "חתימה / שם מלא":"Signature / Full Name"
  };
  const he = {};
  Object.keys(en).forEach(function(k){ he[en[k]] = k; });
  const dict = {he: he, en: en};

  function lang(){ return localStorage.getItem("site_lang") || "he"; }
  function translateText(text, target){
    if(!text) return text;
    let out = text;
    const map = dict[target] || {};
    Object.keys(map).sort(function(a,b){return b.length-a.length;}).forEach(function(k){
      out = out.split(k).join(map[k]);
    });
    return out;
  }
  function skip(el){
    if(!el) return true;
    if(el.closest("#language-switcher")) return true;
    return ["SCRIPT","STYLE","CODE","PRE","TEXTAREA"].includes(el.tagName);
  }
  function apply(target){
    document.documentElement.lang = target;
    document.documentElement.dir = target === "en" ? "ltr" : "rtl";
    if(document.body) document.body.dir = document.documentElement.dir;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function(node){
        if(!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if(skip(node.parentElement)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function(n){
      const p = n.parentElement;
      if(!p.dataset.originalText) p.dataset.originalText = n.nodeValue;
      n.nodeValue = translateText(p.dataset.originalText, target);
    });

    document.querySelectorAll("[placeholder], [title], input[value], button[value]").forEach(function(el){
      if(skip(el)) return;
      ["placeholder","title","value"].forEach(function(attr){
        if(!el.hasAttribute(attr)) return;
        const key = "original_" + attr;
        if(!el.dataset[key]) el.dataset[key] = el.getAttribute(attr) || "";
        el.setAttribute(attr, translateText(el.dataset[key], target));
      });
    });
  }
  function makeButtons(){
    const old = document.getElementById("language-switcher");
    if(old) old.remove();
    const box = document.createElement("div");
    box.id = "language-switcher";
    box.style.position = "fixed";
    box.style.left = "20px";
    box.style.bottom = "20px";
    box.style.zIndex = "999999";
    box.style.display = "flex";
    box.style.gap = "8px";
    box.style.direction = "ltr";
    box.style.background = "rgba(15,20,35,0.92)";
    box.style.padding = "8px";
    box.style.borderRadius = "12px";

    function b(label, target){
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.style.minWidth = "80px";
      btn.style.height = "34px";
      btn.style.border = "0";
      btn.style.borderRadius = "999px";
      btn.style.background = "#fff";
      btn.style.color = "#111";
      btn.style.fontWeight = "700";
      btn.style.cursor = "pointer";
      btn.onclick = function(){ localStorage.setItem("site_lang", target); apply(target); };
      return btn;
    }
    box.appendChild(b("עברית","he"));
    box.appendChild(b("English","en"));
    document.body.appendChild(box);
  }
  window.setSiteLanguage = function(target){ localStorage.setItem("site_lang", target); apply(target); };
  window.addEventListener("DOMContentLoaded", function(){ makeButtons(); apply(lang()); });
  window.addEventListener("load", function(){ makeButtons(); apply(lang()); setTimeout(function(){apply(lang());}, 400); });
})();
`;

fs.writeFileSync(languageFile, code, "utf8");

const oldRefs = [
  "/js/safe-language-switcher.js",
  "/js/auto-interface-language.js",
  "/js/simple-auto-translate.js",
  "/js/language.js",
  "/js/login-translation-force.js"
];

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;
  oldRefs.forEach(function(ref){
    const esc = ref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    html = html.replace(new RegExp("\\s*<script\\s+src=[\"']" + esc + "[\"']\\s*><\\/script>\\s*", "gi"), "\n");
  });
  html = html.replace(/\s*<script\s+src=["']\/js\/clean-full-language-switcher\.js["']\s*><\/script>\s*/gi, "\n");
  if(html.toLowerCase().includes("</body>")){
    html = html.replace(/<\/body>/i, '<script src="/js/clean-full-language-switcher.js"></script>\n</body>');
  } else {
    html += '\n<script src="/js/clean-full-language-switcher.js"></script>\n';
  }
  if(html !== original){
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Updated:", filePath);
  }
}

function walk(dir){
  fs.readdirSync(dir).forEach(function(item){
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if(stat.isDirectory()) walk(full);
    else if(item.toLowerCase().endsWith(".html")) patchHtml(full);
  });
}
walk(publicDir);
console.log("DONE - clean full language switcher installed");
