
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
    "הרשמה עכשיו":"Submit Official Report",
    "הרשמה":"Submit Official Report",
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
    box.style.left = "auto";
    box.style.right = "20px";
    box.style.bottom = "70px";
    box.style.zIndex = "999999";
    box.style.display = "flex";
    box.style.gap = "8px";
    box.style.direction = "rtl";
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


// ADMIN_PANEL_LIVE_TRANSLATION_FIX
(function(){
  let busy = false;

  function runAgain(){
    if (busy) return;
    busy = true;

    try {
      if (typeof window.setSiteLanguage === "function") {
        const current = localStorage.getItem("site_lang") || "he";
        window.setSiteLanguage(current);
      }
    } catch(e) {}

    setTimeout(function(){ busy = false; }, 200);
  }

  window.addEventListener("DOMContentLoaded", function(){
    setTimeout(runAgain, 300);
    setTimeout(runAgain, 1000);
    setTimeout(runAgain, 2000);
  });

  window.addEventListener("load", function(){
    setTimeout(runAgain, 300);
    setTimeout(runAgain, 1000);
    setTimeout(runAgain, 2000);
  });

  function startObserver(){
    if (!document.body || window.__adminTranslationObserverStarted) return;

    window.__adminTranslationObserverStarted = true;

    const observer = new MutationObserver(function(){
      clearTimeout(window.__adminTranslationTimer);
      window.__adminTranslationTimer = setTimeout(runAgain, 250);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  startObserver();
  window.addEventListener("DOMContentLoaded", startObserver);
  window.addEventListener("load", startObserver);
})();
