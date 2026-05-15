const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run this from C:\\digital-downloads");
  process.exit(1);
}

const jsDir = path.join(publicDir, "js");
if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });

const forceJs = `
(function(){
  function fix(){
    var buttons = document.querySelectorAll('button[type="submit"], input[type="submit"]');
    buttons.forEach(function(btn){
      if (btn.tagName === 'INPUT') {
        btn.value = 'שלח דיווח רשמי';
      } else {
        var text = (btn.textContent || '').trim();
        if (!text || text.length < 3) btn.textContent = 'שלח דיווח רשמי';
      }
      btn.style.display = 'flex';
      btn.style.alignItems = 'center';
      btn.style.justifyContent = 'center';
      btn.style.visibility = 'visible';
      btn.style.opacity = '1';
      btn.style.fontSize = '17px';
      btn.style.fontWeight = '800';
      btn.style.color = '#07313a';
      btn.style.whiteSpace = 'nowrap';
    });
  }
  window.addEventListener('DOMContentLoaded', fix);
  window.addEventListener('load', fix);
  setTimeout(fix, 300);
  setTimeout(fix, 1000);
})();
`;

fs.writeFileSync(path.join(jsDir, "force-rights-submit-text.js"), forceJs, "utf8");

function fixFile(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  html = html.replace(
    /<button([^>]*)type=["']submit["']([^>]*)>\s*<\/button>/gi,
    '<button$1type="submit"$2>שלח דיווח רשמי</button>'
  );

  html = html.replace(
    /<button([^>]*)type=["']submit["']([^>]*)>\s*(<[^>]+>\s*<\/[^>]+>\s*)+\s*<\/button>/gi,
    '<button$1type="submit"$2>שלח דיווח רשמי</button>'
  );

  html = html.replace(
    /<button([^>]*)class=["']([^"']*submit[^"']*)["']([^>]*)>\s*<\/button>/gi,
    '<button$1class="$2"$3>שלח דיווח רשמי</button>'
  );

  if (filePath.toLowerCase().includes("rights") && !html.includes("force-rights-submit-text.js")) {
    if (html.toLowerCase().includes("</body>")) {
      html = html.replace(/<\/body>/i, '<script src="/js/force-rights-submit-text.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/force-rights-submit-text.js"></script>\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("FIXED:", filePath);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html")) fixFile(full);
  });
}

walk(publicDir);

console.log("DONE - submit button text restored");
