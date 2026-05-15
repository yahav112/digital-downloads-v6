const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const cssPath = path.join(publicDir, "css", "icon-overflow-fix.css");
const jsPath = path.join(publicDir, "js", "icon-overflow-fix.js");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}

/*
  This fixes the bad previous icon-overflow patch.
  The old CSS used overflow:hidden on main containers and it cut the page.
  This script replaces it with a safe version.
*/

const safeCss = `
/* SAFE ICON FIX - does not hide page content */

/* Hide only known broken/floating icon classes */
.floating-icon,
.broken-icon,
.absolute-icon,
.debug-icon,
.ghost-icon {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

/* Keep icons stable without clipping layout */
svg,
img,
button i,
.icon {
  max-width: 100% !important;
  transform: none !important;
}

/* IMPORTANT:
   Do NOT use overflow:hidden on main-content/table/card/sidebar.
   It breaks the page layout.
*/
`;

if (fs.existsSync(cssPath)) {
  fs.writeFileSync(cssPath, safeCss, "utf8");
  console.log("Replaced icon-overflow-fix.css with safe version");
}

if (fs.existsSync(jsPath)) {
  const safeJs = `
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
`;
  fs.writeFileSync(jsPath, safeJs, "utf8");
  console.log("Replaced icon-overflow-fix.js with safe version");
}

console.log("DONE - bad icon overflow fix repaired");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
