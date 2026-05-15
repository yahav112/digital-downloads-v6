const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "public", "js", "clean-full-language-switcher.js");

if (!fs.existsSync(filePath)) {
  console.log("ERROR: clean-full-language-switcher.js not found");
  console.log("Run this from C:\\digital-downloads");
  process.exit(1);
}

let content = fs.readFileSync(filePath, "utf8");

if (!content.includes("ADMIN_PANEL_LIVE_TRANSLATION_FIX")) {
  const fixCode = `

// ADMIN_PANEL_LIVE_TRANSLATION_FIX
(function(){
  let busy = false;

  function runAgain(){
    if (busy) return;
    busy = true;

    try {
      if (typeof window.setSiteLanguage === "function") {
        const current = localStorage.getItem("site_lang") || "he";
        window.setSiteLanguage(current);
      }
    } catch(e) {}

    setTimeout(function(){ busy = false; }, 200);
  }

  window.addEventListener("DOMContentLoaded", function(){
    setTimeout(runAgain, 300);
    setTimeout(runAgain, 1000);
    setTimeout(runAgain, 2000);
  });

  window.addEventListener("load", function(){
    setTimeout(runAgain, 300);
    setTimeout(runAgain, 1000);
    setTimeout(runAgain, 2000);
  });

  function startObserver(){
    if (!document.body || window.__adminTranslationObserverStarted) return;

    window.__adminTranslationObserverStarted = true;

    const observer = new MutationObserver(function(){
      clearTimeout(window.__adminTranslationTimer);
      window.__adminTranslationTimer = setTimeout(runAgain, 250);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  startObserver();
  window.addEventListener("DOMContentLoaded", startObserver);
  window.addEventListener("load", startObserver);
})();
`;

  content += fixCode;
  fs.writeFileSync(filePath, content, "utf8");
  console.log("DONE - admin panel live translation fix installed");
} else {
  console.log("Already installed - no changes made");
}

console.log("Now restart: Ctrl + C, npm start, then Ctrl + F5");
