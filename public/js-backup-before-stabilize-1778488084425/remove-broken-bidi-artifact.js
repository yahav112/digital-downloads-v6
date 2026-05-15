
(function(){
  function isBrokenBidiText(txt){
    if(!txt) return false;

    txt = txt.trim();

    const badValues = [
      "\\\\ח",
      "/ח",
      "ח/",
      "\\\\h",
      "h\\\\",
      "h/",
      "/h",
      "\\",
      "\\\\n",
      "n/",
      "/n"
    ];

    if (badValues.includes(txt)) return true;

    // מנקה שאריות קצרות מאוד שנוצרות מהחלפת RTL/LTR
    if (txt.length <= 3 && /[\\/]/.test(txt) && /[A-Za-zא-ת]/.test(txt)) {
      return true;
    }

    return false;
  }

  function cleanBrokenBidiArtifacts(){
    document.querySelectorAll("div,span,p,label,strong,b,i,em").forEach(function(el){
      if (el.children && el.children.length > 0) return;

      const txt = (el.innerText || el.textContent || "").trim();

      if (isBrokenBidiText(txt)) {
        el.remove();
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    cleanBrokenBidiArtifacts();
    setInterval(cleanBrokenBidiArtifacts, 500);
  });

  window.addEventListener("load", function(){
    cleanBrokenBidiArtifacts();

    if (document.body) {
      const obs = new MutationObserver(function(){
        setTimeout(cleanBrokenBidiArtifacts, 50);
      });

      obs.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  });

  document.addEventListener("click", function(){
    setTimeout(cleanBrokenBidiArtifacts, 80);
    setTimeout(cleanBrokenBidiArtifacts, 400);
  });
})();
