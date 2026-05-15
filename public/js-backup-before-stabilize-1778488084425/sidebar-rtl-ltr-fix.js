
(function(){
  function getLang(){
    return localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || document.documentElement.lang || "he";
  }

  function applySidebarDirection(){
    var lang = getLang();
    var dir = lang === "en" ? "ltr" : "rtl";

    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "he");
    if (document.body) document.body.setAttribute("dir", dir);

    var selectors = [
      ".sidebar",
      "aside",
      "nav",
      ".nav-item",
      ".menu-item",
      ".logout",
      "a",
      "button"
    ];

    selectors.forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){
        if (el.closest("#auto-language-switcher") || el.closest("#login-force-lang-switcher")) return;

        el.style.direction = dir;
        el.style.textAlign = dir === "rtl" ? "right" : "left";
        el.style.unicodeBidi = "plaintext";
      });
    });

    // תיקון מיד לכפתור יציאה מהחשבון
    document.querySelectorAll("button, a, div, span").forEach(function(el){
      var txt = (el.textContent || "").trim();
      if (txt.includes("יציאה") || txt.includes("Logout")) {
        el.style.direction = dir;
        el.style.textAlign = "center";
        el.style.whiteSpace = "nowrap";
        el.style.overflow = "hidden";
        el.style.textOverflow = "ellipsis";
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    applySidebarDirection();
    setTimeout(applySidebarDirection, 200);
    setTimeout(applySidebarDirection, 700);
    setTimeout(applySidebarDirection, 1500);
  });

  document.addEventListener("click", function(){
    setTimeout(applySidebarDirection, 100);
  });

  var obs = new MutationObserver(function(){
    setTimeout(applySidebarDirection, 80);
  });

  window.addEventListener("load", function(){
    if(document.body){
      obs.observe(document.body, { childList:true, subtree:true, characterData:true });
    }
  });

  window.fixSidebarDirection = applySidebarDirection;
})();
