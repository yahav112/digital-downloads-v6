
(function(){
  function isLogin(){
    return location.pathname === "/" ||
           location.pathname.includes("login") ||
           document.body.innerText.includes("כניסה לחשבון") ||
           document.body.innerText.includes("Login");
  }

  function restore(){
    if (!isLogin()) return;

    document.body.classList.add("login-page");

    document.querySelectorAll("#product-logo-manager, .product-logo-upload-box").forEach(function(el){
      el.remove();
    });

    var btn =
      document.querySelector(".rights-report-public-link") ||
      document.querySelector("a[href*='rights-holder-report']") ||
      document.querySelector("a[href*='company-report']");

    if (!btn) {
      btn = document.createElement("a");
      btn.href = "/rights-holder-report";
      btn.textContent = "דיווח זכויות / חברה";
      document.body.appendChild(btn);
    }

    btn.id = "public-rights-report-button";
    btn.classList.add("rights-report-public-link");
    if (!btn.textContent.trim()) btn.textContent = "דיווח זכויות / חברה";
    btn.style.display = "inline-flex";
    btn.style.visibility = "visible";
    btn.style.opacity = "1";
    btn.style.pointerEvents = "auto";
  }

  window.addEventListener("DOMContentLoaded", restore);
  window.addEventListener("load", restore);
  setTimeout(restore, 300);
  setTimeout(restore, 1000);
})();
