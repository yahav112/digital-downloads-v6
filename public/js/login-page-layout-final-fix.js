
(function(){
  function markLoginPage(){
    const isLogin =
      location.pathname === "/" ||
      location.pathname.includes("login") ||
      document.title.toLowerCase().includes("login") ||
      document.body.innerText.includes("כניסה לחשבון") ||
      document.body.innerText.includes("Login");

    if (!isLogin) return;

    document.body.classList.add("login-page");

    document.querySelectorAll("#product-logo-manager, .product-logo-upload-box").forEach(function(el){
      el.remove();
    });

    document.querySelectorAll(".rights-report-public-link, a[href*='rights-holder-report']").forEach(function(el){
      el.remove();
    });

    const lang = document.getElementById("language-switcher");
    if (lang) {
      lang.style.position = "fixed";
      lang.style.right = "24px";
      lang.style.left = "auto";
      lang.style.bottom = "28px";
      lang.style.top = "auto";
      lang.style.zIndex = "999999";
      lang.style.display = "flex";
      lang.style.gap = "8px";
      lang.style.direction = "ltr";
    }
  }

  window.addEventListener("DOMContentLoaded", markLoginPage);
  window.addEventListener("load", markLoginPage);
  setTimeout(markLoginPage, 300);
  setTimeout(markLoginPage, 1000);
})();


</div>

<div id="final-terms-footer" style="
position: fixed;
bottom: 12px;
left: 50%;
transform: translateX(-50%);
z-index: 9999;
text-align: center;
">
  <a href="/terms.html" style="
    color:#22d3ee;
    text-decoration:none;
    font-weight:bold;
    font-size:15px;
  ">
    תקנון
  </a>

  <div style="
    margin-top:4px;
    color:#94a3b8;
    font-size:12px;
  ">
    © כל הזכויות שמורות להורדות דיגיטליות
  </div>
</div>
