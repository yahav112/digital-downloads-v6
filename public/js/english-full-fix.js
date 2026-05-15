
(function(){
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
