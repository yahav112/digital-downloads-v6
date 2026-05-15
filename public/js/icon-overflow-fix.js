
(function(){
  function fixOnlyRealFloatingIcons(){
    document.querySelectorAll(".floating-icon,.broken-icon,.absolute-icon,.debug-icon,.ghost-icon").forEach(function(el){
      el.style.display = "none";
      el.style.visibility = "hidden";
      el.style.opacity = "0";
      el.style.pointerEvents = "none";
    });
  }

  window.addEventListener("DOMContentLoaded", fixOnlyRealFloatingIcons);
  window.addEventListener("load", fixOnlyRealFloatingIcons);
  setTimeout(fixOnlyRealFloatingIcons, 500);
})();
