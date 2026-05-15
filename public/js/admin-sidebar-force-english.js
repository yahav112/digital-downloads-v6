
(function(){
  const EN = {
    "לוח בקרה": "Dashboard",
    "סקירה כללית": "Overview",
    "ניהול": "Management",
    "מערכת": "System",
    "משתמשים": "Users",
    "תשלומים": "Payments",
    "מוצרים": "Products",
    "דוחות כספיים": "Financial Reports",
    "דיווחים": "Reports",
    "זכויות יוצרים": "Copyright",
    "דיווחי חברות": "Company Reports",
    "לוגים": "Logs",
    "יציאה": "Logout"
  };

  const HE = {};
  Object.keys(EN).forEach(function(k){ HE[EN[k]] = k; });

  function currentLang(){
    return localStorage.getItem("site_lang") || localStorage.getItem("language") || localStorage.getItem("lang") || "he";
  }

  function replaceTextNode(node, map){
    let txt = node.nodeValue;
    if (!txt || !txt.trim()) return;

    if (!node.parentElement.dataset.adminSidebarOriginalText) {
      node.parentElement.dataset.adminSidebarOriginalText = txt;
    }

    let base = node.parentElement.dataset.adminSidebarOriginalText;
    Object.keys(map).sort(function(a,b){ return b.length - a.length; }).forEach(function(key){
      base = base.split(key).join(map[key]);
    });

    node.nodeValue = base;
  }

  function translateAdminSidebar(){
    const lang = currentLang();
    const map = lang === "en" ? EN : HE;

    document.querySelectorAll("aside, nav, .sidebar, [class*='sidebar'], [class*='admin']").forEach(function(area){
      const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT, {
        acceptNode: function(node){
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (node.parentElement && node.parentElement.closest("#language-switcher")) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function(n){ replaceTextNode(n, map); });
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    translateAdminSidebar();
    setTimeout(translateAdminSidebar, 300);
    setTimeout(translateAdminSidebar, 1000);
  });

  window.addEventListener("load", function(){
    translateAdminSidebar();
    setTimeout(translateAdminSidebar, 300);
    setTimeout(translateAdminSidebar, 1000);
  });

  const observer = new MutationObserver(function(){
    clearTimeout(window.__adminSidebarTranslateTimer);
    window.__adminSidebarTranslateTimer = setTimeout(translateAdminSidebar, 150);
  });

  function start(){
    if (!document.body || window.__adminSidebarTranslateStarted) return;
    window.__adminSidebarTranslateStarted = true;
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  start();
  window.addEventListener("DOMContentLoaded", start);
  window.addEventListener("load", start);
})();
