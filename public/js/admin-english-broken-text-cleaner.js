
(function(){
  function isAdminPage(){
    return location.pathname.includes("/admin");
  }

  function isEnglish(){
    const lang =
      localStorage.getItem("site_lang") ||
      localStorage.getItem("language") ||
      localStorage.getItem("lang") ||
      document.documentElement.lang ||
      "";
    return String(lang).toLowerCase().includes("en") || document.documentElement.dir === "ltr";
  }

  function badText(t){
    if (!t) return false;
    t = String(t).trim();

    if (t === "\\ח\\ח\\ח" || t === "\\חחח" || t === "\\חוח" || t === "\\n" || t === "n\\") return true;
    if (t.length <= 12 && /[\\/]/.test(t) && /[א-ת]/.test(t)) return true;
    if (t.length <= 14 && /^[\\/א-ת\s]+$/.test(t) && /[\\/]/.test(t)) return true;

    return false;
  }

  function clean(){
    if (!isAdminPage()) return;
    if (!isEnglish()) return;

    document.body.classList.add("admin-english-clean-page");

    Array.from(document.body.childNodes).forEach(function(node){
      if (node.nodeType === Node.TEXT_NODE && badText(node.nodeValue)) node.remove();
    });

    document.querySelectorAll("body *").forEach(function(el){
      if (el.id === "language-switcher") return;
      if (el.querySelector("input,button,a,form,select,textarea,img,svg")) return;

      const t = (el.textContent || "").trim();
      if (badText(t)) el.remove();
    });
  }

  window.addEventListener("DOMContentLoaded", clean);
  window.addEventListener("load", clean);
  setTimeout(clean, 200);
  setTimeout(clean, 800);
  setTimeout(clean, 1500);
  setInterval(clean, 1200);
})();
