
(function(){
  function fixSubmitButton(){
    var path = window.location.pathname || "";
    if (!path.includes("rights-holder-report")) return;

    var buttons = document.querySelectorAll(
      '#rightsForm button[type="submit"], .rights-form button[type="submit"], form button[type="submit"], button.submit-btn'
    );

    buttons.forEach(function(btn){
      var lang = localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || "he";
      var wanted = lang === "en" ? "Submit Official Report" : "שלח דיו רשמי";

      if (!btn.textContent || !btn.textContent.trim() || btn.textContent.trim().length < 3) {
        btn.textContent = wanted;
      }

      btn.style.position = "static";
      btn.style.display = "inline-flex";
      btn.style.alignItems = "center";
      btn.style.justifyContent = "center";
      btn.style.width = "auto";
      btn.style.minWidth = "180px";
      btn.style.height = "auto";
      btn.style.minHeight = "44px";
      btn.style.padding = "12px 22px";
      btn.style.marginTop = "14px";
      btn.style.borderRadius = "12px";
      btn.style.background = "#06b6d4";
      btn.style.color = "#00111a";
      btn.style.fontWeight = "700";
      btn.style.fontSize = "16px";
      btn.style.whiteSpace = "nowrap";
      btn.style.overflow = "visible";
      btn.style.transform = "none";
      btn.style.right = "auto";
      btn.style.left = "auto";
      btn.style.top = "auto";
      btn.style.bottom = "auto";
      btn.style.boxShadow = "none";
      btn.style.direction = lang === "en" ? "ltr" : "rtl";
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    fixSubmitButton();
    setTimeout(fixSubmitButton, 300);
    setTimeout(fixSubmitButton, 1000);
  });

  window.addEventListener("load", fixSubmitButton);

  document.addEventListener("click", function(){
    setTimeout(fixSubmitButton, 100);
    setTimeout(fixSubmitButton, 500);
  });
})();
