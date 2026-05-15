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

const languageJs = `(function(){
const dict = {
  en: {
    "הורדות דיגיטליות":"Digital Downloads",
    "פלטפורמת הורדות דיגיטליות":"Digital Downloads Platform",
    "חנות מוצרים":"Product Store",
    "הרכישות שלי":"My Purchases",
    "שלח דיווח":"Send Report",
    "הפרופיל שלי":"My Profile",
    "יציאה מהחשבון":"Logout",
    "כניסה לחשבון":"Login",
    "הרשמה עכשיו":"Register",
    "יצירת חשבון חדש":"Create New Account",
    "שם מלא":"Full Name",
    "כתובת אימייל":"Email Address",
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
    "דוחות":"Reports",
    "דוחות כספיים":"Financial Reports",
    "דיווחי זכויות יוצרים":"Copyright Reports",
    "דיווחי חברות":"Company Reports",
    "דיווח זכויות / חברה":"Rights Holder Report",
    "זכויות יוצרים":"Copyright",
    "ממתין":"Pending",
    "שולם":"Paid",
    "לא שולם":"Unpaid",
    "הכל":"All",
    "סכום":"Amount",
    "סטטוס":"Status",
    "תאריך":"Date",
    "עדכן":"Update",
    "מחק":"Delete",
    "הורדה":"Download",
    "קובץ להורדה":"Download File",
    "רכוש עכשיו":"Buy Now",
    "שלח":"Submit",
    "שלח דיווח רשמי":"Submit Official Report",
    "שם החברה":"Company Name",
    "שם הנציג":"Representative Name",
    "אימייל עסקי":"Business Email",
    "שם המוצר":"Product Name",
    "קובץ המוצר": "Product File",
    "קישור למוצר באתר":"Product Link",
    "קטגוריה":"Category",
    "תוכנה":"Software",
    "חתימה / שם מלא":"Signature / Full Name"
  },
  he: {
    "Digital Downloads":"הורדות דיגיטליות",
    "Digital Downloads Platform":"פלטפורמת הורדות דיגיטליות",
    "Product Store":"חנות מוצרים",
    "My Purchases":"הרכישות שלי",
    "Send Report":"שלח דיווח",
    "My Profile":"הפרופיל שלי",
    "Logout":"יציאה מהחשבון",
    "Login":"כניסה לחשבון",
    "Register":"הרשמה עכשיו",
    "Create New Account":"יצירת חשבון חדש",
    "Full Name":"שם מלא",
    "Email Address":"כתובת אימייל",
    "Password":"סיסמה",
    "Profile Picture":"תמונת פרופיל",
    "Choose File":"בחר קובץ",
    "Already have an account?":"כבר יש לך חשבון?",
    "No account?":"אין לך חשבון?",
    "Admin Panel":"פאנל מנהל",
    "Payment Management":"ניהול תשלומים",
    "Approve and update payment status":"אישור ועדכון סטטוס תשלומים",
    "All Payments":"כל התשלומים",
    "Users":"משתמשים",
    "Products":"מוצרים",
    "Reports":"דוחות",
    "Financial Reports":"דוחות כספיים",
    "Copyright Reports":"דיווחי זכויות יוצרים",
    "Company Reports":"דיווחי חברות",
    "Rights Holder Report":"דיווח זכויות / חברה",
    "Copyright":"זכויות יוצרים",
    "Pending":"ממתין",
    "Paid":"שולם",
    "Unpaid":"לא שולם",
    "All":"הכל",
    "Amount":"סכום",
    "Status":"סטטוס",
    "Date":"תאריך",
    "Update":"עדכן",
    "Delete":"מחק",
    "Download":"הורדה",
    "Download File":"קובץ להורדה",
    "Buy Now":"רכוש עכשיו",
    "Submit":"שלח",
    "Submit Official Report":"שלח דיווח רשמי",
    "Company Name":"שם החברה",
    "Representative Name":"שם הנציג",
    "Business Email":"אימייל עסקי",
    "Product Name":"שם המוצר",
    "Product File":"קובץ המוצר",
    "Product Link":"קישור למוצר באתר",
    "Category":"קטגוריה",
    "Software":"תוכנה",
    "Signature / Full Name":"חתימה / שם מלא"
  }
};

function lang(){ return localStorage.getItem("site_lang") || "he"; }

function trText(text, l){
  if(!text) return text;
  let out = text;
  const d = dict[l] || {};
  Object.keys(d).sort((a,b)=>b.length-a.length).forEach(k=>{
    out = out.split(k).join(d[k]);
  });
  return out;
}

function skip(el){
  if(!el) return true;
  if(["SCRIPT","STYLE","CODE","PRE"].includes(el.tagName)) return true;
  if(el.closest("#language-switcher")) return true;
  return false;
}

function apply(l){
  document.documentElement.lang = l;
  document.documentElement.dir = l === "en" ? "ltr" : "rtl";
  document.body.dir = document.documentElement.dir;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n){
      if(!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if(skip(n.parentElement)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n=>{
    if(!n.parentElement.dataset.origText) n.parentElement.dataset.origText = n.nodeValue;
    n.nodeValue = trText(n.parentElement.dataset.origText, l);
  });

  document.querySelectorAll("[placeholder], [title], input[value], button[value]").forEach(el=>{
    if(skip(el)) return;
    ["placeholder","title","value"].forEach(a=>{
      if(el.hasAttribute(a)){
        const key = "orig_" + a;
        if(!el.dataset[key]) el.dataset[key] = el.getAttribute(a) || "";
        el.setAttribute(a, trText(el.dataset[key], l));
      }
    });
  });
}

function switcher(){
  if(document.getElementById("language-switcher")) return;
  const box = document.createElement("div");
  box.id = "language-switcher";
  box.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:99999;display:flex;gap:8px;direction:ltr";
  box.innerHTML = '<button type="button" data-l="he">עברית</button><button type="button" data-l="en">English</button>';
  const st = document.createElement("style");
  st.textContent = "#language-switcher button{border:0;border-radius:10px;padding:8px 14px;background:#fff;color:#111;font-weight:700;cursor:pointer;box-shadow:none}";
  document.head.appendChild(st);
  document.body.appendChild(box);
  box.querySelectorAll("button").forEach(b=>b.onclick=()=>{localStorage.setItem("site_lang", b.dataset.l); apply(b.dataset.l);});
}

window.addEventListener("DOMContentLoaded",()=>{switcher(); apply(lang());});
window.addEventListener("load",()=>{switcher(); apply(lang());});
})();`;

fs.writeFileSync(path.join(jsDir, "safe-language-switcher.js"), languageJs, "utf8");

const old = [
  '<script src="/js/language.js"></script>',
  "<script src='/js/language.js'></script>",
  '<script src="/js/auto-interface-language.js"></script>',
  "<script src='/js/auto-interface-language.js'></script>",
  '<script src="/js/login-translation-force.js"></script>',
  "<script src='/js/login-translation-force.js'></script>"
];

function patch(file){
  let html = fs.readFileSync(file, "utf8");
  old.forEach(s => html = html.split(s).join(""));
  html = html.replace(/"\\\\n "/g, "");
  html = html.replace(/\\\\n/g, "");
  if(!html.includes("/js/safe-language-switcher.js")){
    html = html.replace(/<\/body>/i, '<script src="/js/safe-language-switcher.js"></script>\n</body>');
  }
  fs.writeFileSync(file, html, "utf8");
  console.log("Updated:", file);
}

function walk(dir){
  fs.readdirSync(dir).forEach(name=>{
    const full = path.join(dir, name);
    if(fs.statSync(full).isDirectory()) walk(full);
    else if(name.toLowerCase().endsWith(".html")) patch(full);
  });
}
walk(publicDir);
console.log("DONE");
