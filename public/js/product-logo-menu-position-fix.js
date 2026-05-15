
(function(){
  function isAdmin(){
    return location.pathname.includes("/admin");
  }

  function findLogsItem(){
    const items = Array.from(document.querySelectorAll("a, button, div, li, span"));
    return items.find(el => {
      const t = (el.innerText || el.textContent || "").trim();
      return t === "לוגים" || t === "Logs";
    });
  }

  function moveLogoButton(){
    if (!isAdmin()) {
      document.querySelectorAll("#product-logo-manager").forEach(el => el.remove());
      return;
    }

    const manager = document.getElementById("product-logo-manager");
    if (!manager) return;

    const logs = findLogsItem();
    if (!logs) return;

    let menuItem = logs.closest("a, button, li, .menu-item, [class*='item'], [class*='nav']");
    if (!menuItem) menuItem = logs;

    const parent = menuItem.parentElement;
    if (!parent) return;

    manager.classList.add("product-logo-menu-item-fixed");

    if (manager.parentElement !== parent || manager.previousElementSibling !== menuItem) {
      parent.insertBefore(manager, menuItem.nextSibling);
    }

    const btn = manager.querySelector("#product-logo-manager-toggle");
    if (btn) {
      btn.innerHTML = "🖼️ <span>לוגו מוצר</span>";
    }
  }

  window.addEventListener("DOMContentLoaded", function(){
    setTimeout(moveLogoButton, 300);
    setTimeout(moveLogoButton, 1000);
    setTimeout(moveLogoButton, 2000);
  });

  window.addEventListener("load", function(){
    setTimeout(moveLogoButton, 300);
    setTimeout(moveLogoButton, 1000);
    setTimeout(moveLogoButton, 2000);
  });

  const obs = new MutationObserver(function(){
    clearTimeout(window.__productLogoMoveTimer);
    window.__productLogoMoveTimer = setTimeout(moveLogoButton, 250);
  });

  function start(){
    if (!document.body || window.__productLogoMoveStarted) return;
    window.__productLogoMoveStarted = true;
    obs.observe(document.body, { childList:true, subtree:true });
  }

  start();
  window.addEventListener("DOMContentLoaded", start);
  window.addEventListener("load", start);
})();
