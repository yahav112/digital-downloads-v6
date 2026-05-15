
(function(){
  function getLang(){
    return localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || document.documentElement.lang || "he";
  }

  function fixBrandText(){
    var lang = getLang();

    document.querySelectorAll("*").forEach(function(el){
      if(el.children.length !== 0) return;

      var t = (el.textContent || "").trim();

      if(lang === "he"){
        if(t === "Digital הורדה" || t === "Digital Downloads"){
          el.textContent = "הורדות דיגיטליות";
        }
        if(t === "Approved"){
          el.textContent = "מאושר";
        }
      }

      if(lang === "en"){
        if(t === "הורדות דיגיטליות" || t === "Digital הורדה"){
          el.textContent = "Digital Downloads";
        }
        if(t === "מאושר"){
          el.textContent = "Approved";
        }
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    fixBrandText();
    setTimeout(fixBrandText, 300);
    setTimeout(fixBrandText, 1000);
  });

  document.addEventListener("click", function(){
    setTimeout(fixBrandText, 200);
  });
})();
