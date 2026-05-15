
(function(){
  function isRightsPage(){
    return location.pathname.includes("rights-holder-report");
  }

  function badText(t){
    if (!t) return false;
    t = t.trim();

    if (t === "\\חחח" || t === "\\חוח" || t === "\\n" || t === "n\\" || t === "\\ח" || t === "ח\\") return true;

    // very short broken fragments with slash/backslash and Hebrew letters
    if (t.length <= 6 && /[\\/]/.test(t) && /[א-ת]/.test(t)) return true;

    // repeated broken Hebrew chars in the corner
    if (t.length <= 6 && /^[\\/א-ת]+$/.test(t) && /[\\/]/.test(t)) return true;

    return false;
  }

  function clean(){
    if (!isRightsPage()) return;

    document.body.classList.add("rights-holder-report-page");

    Array.from(document.body.childNodes).forEach(function(node){
      if (node.nodeType === Node.TEXT_NODE && badText(node.nodeValue)) {
        node.remove();
      }
    });

    document.querySelectorAll("body *").forEach(function(el){
      if (el.id === "language-switcher") return;
      if (el.querySelector("input,button,a,form,select,textarea,img,svg")) return;

      const t = (el.textContent || "").trim();

      if (badText(t)) {
        el.remove();
      }
    });
  }

  window.addEventListener("DOMContentLoaded", clean);
  window.addEventListener("load", clean);
  setTimeout(clean, 200);
  setTimeout(clean, 800);
  setTimeout(clean, 1500);

  // after language switch / refresh scripts
  setInterval(clean, 1200);
})();
