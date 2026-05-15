
(function(){
  function getLang(){
    return localStorage.getItem("interface_language") ||
           localStorage.getItem("site_lang") ||
           document.documentElement.lang ||
           "he";
  }

  function fixDirection(){
    var lang = getLang();
    var dir = lang === "en" ? "ltr" : "rtl";

    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "he");
    if (document.body) document.body.setAttribute("dir", dir);

    document.querySelectorAll("h1,h2,h3,p,span,label,button,a,div,input,textarea,select").forEach(function(el){
      if (el.closest("#auto-language-switcher") ||
          el.closest("#floating-language-switcher") ||
          el.closest("#sidebar-language-switcher") ||
          el.closest("#login-force-lang-switcher")) {
        return;
      }

      el.style.unicodeBidi = "plaintext";

      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT") {
        el.style.direction = dir;
        el.style.textAlign = dir === "rtl" ? "right" : "left";
      }
    });

    cleanBrokenFloatingLetters();
  }

  function cleanBrokenFloatingLetters(){
    document.querySelectorAll("span,div,p").forEach(function(el){
      if (el.children.length > 0) return;

      var t = (el.textContent || "").trim();

      // מנקה שאריות קטנות כמו \ח / h / אות בודדת שנתקעו במסך
      if (
        t === "\\ח" ||
        t === "/ח" ||
        t === "ח/" ||
        t === "h\\" ||
        t === "\\h" ||
        t === "h/" ||
        t === "/h"
      ) {
        el.classList.add("bidi-broken-text-hidden");
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    fixDirection();
    setTimeout(fixDirection, 200);
    setTimeout(fixDirection, 700);
    setTimeout(fixDirection, 1500);
  });

  window.addEventListener("load", function(){
    fixDirection();

    if (document.body) {
      var obs = new MutationObserver(function(){
        setTimeout(fixDirection, 80);
      });

      obs.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  });

  document.addEventListener("click", function(){
    setTimeout(fixDirection, 100);
    setTimeout(fixDirection, 500);
  });

  window.fixBidiProfessional = fixDirection;
})();
