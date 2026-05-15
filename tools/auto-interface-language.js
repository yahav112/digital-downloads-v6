
(function () {
  const dictionary = {
    en: {
      "חנות הורדות": "Download Store",
      "חנות מוצרים": "Product Store",
      "רכוש עכשיו": "Buy Now",
      "הורד עכשיו": "Download Now",
      "הורדה": "Download",
      "תשלום": "Payment",
      "תשלום בדיקה": "Test Payment",
      "מחיר": "Price",
      "צריך לשלם קודם": "Payment required first",
      "אין גישה. צריך לשלם קודם.": "Access denied. Payment is required first.",
      "התשלום אושר. ההורדה נפתחה.": "Payment approved. Download unlocked.",
      "לוח בקרה": "Dashboard",
      "חזרה לדשבורד": "Back to Dashboard",
      "התחברות": "Login",
      "הרשמה": "Register",
      "התנתקות": "Logout",
      "יציאה": "Logout",
      "משתמשים": "Users",
      "תשלומים": "Payments",
      "מוצרים": "Products",
      "דיווחים": "Reports",
      "דוחות כספיים": "Financial Reports",
      "זכויות יוצרים": "Copyright",
      "דיווחי חברות": "Company Reports",
      "דיווח בעל זכויות / חברה": "Rights Holder / Company Report",
      "דיווח זכויות יוצרים": "Copyright Report",
      "שם החברה": "Company Name",
      "שם הנציג": "Representative Name",
      "תפקיד הנציג": "Representative Role",
      "אימייל עסקי": "Business Email",
      "אתר החברה": "Company Website",
      "דומיין רשמי": "Official Domain",
      "שם המוצר / הקובץ המדווח": "Reported Product / File Name",
      "קישור למוצר באתר": "Product URL on the Site",
      "סוג הזכות": "Rights Type",
      "מסמכי הוכחת בעלות / ייצוג": "Proof of Ownership / Authorization Documents",
      "פירוט הבקשה": "Request Details",
      "חתימה / שם מלא": "Signature / Full Name",
      "שלח דיווח רשמי": "Submit Official Report",
      "הדיווח נשלח בהצלחה. נבדוק אותו בהקדם.": "The report was submitted successfully. We will review it soon.",
      "שגיאה בשליחת הדיווח": "Error submitting the report",
      "חדש": "New",
      "ממתין": "Pending",
      "שולם": "Paid",
      "מאושר": "Approved",
      "נדחה": "Rejected",
      "בטיפול": "In Progress",
      "מחק": "Delete",
      "מחק תשלום": "Delete Payment",
      "מחק + הסר גישה": "Delete + Remove Access",
      "הכל": "All",
      "שם": "Name",
      "אימייל": "Email",
      "סיסמה": "Password",
      "סטטוס": "Status",
      "תאריך": "Date",
      "סכום": "Amount",
      "משתמש": "User",
      "מוצר": "Product",
      "פעולות": "Actions",
      "חיפוש": "Search",
      "ברוכים הבאים": "Welcome",
      "הפרופיל שלי": "My Profile",
      "הרכישות שלי": "My Purchases",
      "שלח דיווח": "Send Report"
    }
  };

  dictionary.he = {};
  Object.keys(dictionary.en).forEach(function (he) {
    dictionary.he[dictionary.en[he]] = he;
  });

  let currentLanguage = localStorage.getItem("interface_language") || "he";
  let applying = false;

  function translateText(text, lang) {
    if (!text || !dictionary[lang]) return text;
    let output = text;
    const keys = Object.keys(dictionary[lang]).sort(function(a, b){ return b.length - a.length; });
    keys.forEach(function(key){
      output = output.split(key).join(dictionary[lang][key]);
    });
    return output;
  }

  function shouldSkip(node) {
    if (!node || !node.parentElement) return true;
    const tag = node.parentElement.tagName;
    return ["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"].includes(tag);
  }

  function translateNodeText(root, lang) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function(node) {
        if (shouldSkip(node)) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function(node) {
      const newText = translateText(node.nodeValue, lang);
      if (newText !== node.nodeValue) node.nodeValue = newText;
    });
  }

  function translateAttributes(root, lang) {
    const elements = root.querySelectorAll ? root.querySelectorAll("*") : [];
    elements.forEach(function(el) {
      ["placeholder", "title", "aria-label"].forEach(function(attr) {
        if (el.hasAttribute && el.hasAttribute(attr)) {
          const val = el.getAttribute(attr);
          const newVal = translateText(val, lang);
          if (newVal !== val) el.setAttribute(attr, newVal);
        }
      });
    });
  }

  function updateButtons() {
    const box = document.getElementById("auto-language-switcher");
    if (!box) return;
    const heBtn = box.querySelector("[data-lang-btn='he']");
    const enBtn = box.querySelector("[data-lang-btn='en']");
    if (heBtn) heBtn.style.opacity = currentLanguage === "he" ? "1" : "0.55";
    if (enBtn) enBtn.style.opacity = currentLanguage === "en" ? "1" : "0.55";
  }

  function applyLanguage(lang) {
    if (applying || !document.body) return;
    applying = true;
    currentLanguage = lang;
    localStorage.setItem("interface_language", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
    document.body.dir = lang === "he" ? "rtl" : "ltr";
    translateNodeText(document.body, lang);
    translateAttributes(document.body, lang);
    updateButtons();
    setTimeout(function(){ applying = false; }, 100);
  }

  function addSwitcher() {
    if (document.getElementById("auto-language-switcher")) return;
    const box = document.createElement("div");
    box.id = "auto-language-switcher";
    box.style.position = "fixed";
    box.style.right = "18px";
    box.style.bottom = "78px";
    box.style.zIndex = "999999";
    box.style.display = "flex";
    box.style.gap = "8px";
    box.style.direction = "ltr";
    box.innerHTML = '<button data-lang-btn="he" style="padding:9px 13px;border:0;border-radius:12px;cursor:pointer;font-weight:bold;background:#e5e7eb;color:#111827;box-shadow:0 4px 12px rgba(0,0,0,.25)">עברית</button><button data-lang-btn="en" style="padding:9px 13px;border:0;border-radius:12px;cursor:pointer;font-weight:bold;background:#e5e7eb;color:#111827;box-shadow:0 4px 12px rgba(0,0,0,.25)">English</button>';
    document.body.appendChild(box);
    box.querySelector("[data-lang-btn='he']").onclick = function(){ applyLanguage("he"); };
    box.querySelector("[data-lang-btn='en']").onclick = function(){ applyLanguage("en"); };
    updateButtons();
  }

  function watchDynamicContent() {
    const observer = new MutationObserver(function() {
      if (applying) return;
      setTimeout(function(){ applyLanguage(currentLanguage); }, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.setInterfaceLanguage = applyLanguage;

  window.addEventListener("DOMContentLoaded", function () {
    addSwitcher();
    applyLanguage(currentLanguage);
    watchDynamicContent();
  });
})();
