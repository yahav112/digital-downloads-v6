const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");

if (!fs.existsSync(publicDir) || !fs.existsSync(jsDir)) {
  console.log("ERROR: public/js folder not found. Run this from C:\\digital-downloads");
  process.exit(1);
}

const backupDir = path.join(publicDir, "js-backup-before-stabilize-" + Date.now());
fs.mkdirSync(backupDir, { recursive: true });

fs.readdirSync(jsDir).forEach(file => {
  const full = path.join(jsDir, file);
  if (fs.statSync(full).isFile()) {
    fs.copyFileSync(full, path.join(backupDir, file));
  }
});

console.log("Backup created:", backupDir);

const safeSwitcher = `
(function(){
  function removeOld(){
    document.querySelectorAll('#language-switcher').forEach(function(el){ el.remove(); });
  }

  function createSwitcher(){
    removeOld();

    var box = document.createElement('div');
    box.id = 'language-switcher';
    box.style.position = 'fixed';
    box.style.right = '24px';
    box.style.bottom = '92px';
    box.style.left = 'auto';
    box.style.top = 'auto';
    box.style.zIndex = '999999';
    box.style.display = 'flex';
    box.style.gap = '8px';
    box.style.direction = 'ltr';
    box.style.padding = '8px';
    box.style.borderRadius = '12px';
    box.style.background = 'rgba(10,15,30,0.92)';
    box.style.border = '1px solid rgba(255,255,255,0.12)';

    function makeBtn(label, lang){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.style.minWidth = '78px';
      btn.style.height = '34px';
      btn.style.border = '0';
      btn.style.borderRadius = '999px';
      btn.style.background = '#fff';
      btn.style.color = '#111';
      btn.style.fontWeight = '700';
      btn.style.fontSize = '13px';
      btn.style.cursor = 'pointer';
      btn.onclick = function(){
        localStorage.setItem('site_lang', lang);
        localStorage.setItem('language', lang);
        localStorage.setItem('lang', lang);
        location.reload();
      };
      return btn;
    }

    box.appendChild(makeBtn('עברית', 'he'));
    box.appendChild(makeBtn('English', 'en'));
    document.body.appendChild(box);
  }

  window.addEventListener('DOMContentLoaded', createSwitcher);
  window.addEventListener('load', createSwitcher);
})();
`;

fs.writeFileSync(path.join(jsDir, "safe-language-switcher.js"), safeSwitcher, "utf8");
console.log("Replaced safe-language-switcher.js with safe version");

const disableList = [
  "auto-interface-language.js",
  "header-logo-translation-layout-fix.js",
  "bidi-professional-fix.js",
  "final-ui-polish-fix.js",
  "remove-broken-bidi-artifact.js",
  "sidebar-rtl-fix.js",
  "sidebar-ltr-fix.js",
  "simple-clean-fix.js",
  "force-rights-submit-text.js"
];

disableList.forEach(file => {
  const full = path.join(jsDir, file);
  if (fs.existsSync(full)) {
    const disabled = full + ".disabled";
    if (!fs.existsSync(disabled)) {
      fs.renameSync(full, disabled);
      console.log("Disabled:", file);
    }
  }
});

const adminFix = `
(function(){
  function txt(el){ return (el.textContent || '').trim(); }

  function fixSelects(){
    document.querySelectorAll('select').forEach(function(sel){
      Array.from(sel.options).forEach(function(opt){
        var v = (opt.value || '').toLowerCase();
        var t = txt(opt);

        if (!t) {
          if (v.includes('paid') || v === 'שולם') opt.textContent = 'שולם';
          else if (v.includes('unpaid') || v === 'לא שולם') opt.textContent = 'לא שולם';
          else if (v.includes('pending') || v === 'ממתין') opt.textContent = 'ממתין';
        }

        var now = txt(opt);
        if (now === 'paid') opt.textContent = 'שולם';
        if (now === 'unpaid') opt.textContent = 'לא שולם';
        if (now === 'pending') opt.textContent = 'ממתין';
      });
    });
  }

  function fixFilterButtons(){
    var wanted = ['הכל','ממתינים','מאושרים','חסומים','חדשים','חיפוש'];
    var buttons = Array.from(document.querySelectorAll('button, .filter-btn, .tab, [role="button"]'));
    var empties = buttons.filter(function(b){
      var t = txt(b);
      return !t || t.length < 2;
    });

    empties.forEach(function(b, i){
      if (i < wanted.length) b.textContent = wanted[i];
    });
  }

  function fixSidebar(){
    var map = [
      ['users','משתמשים'],
      ['products','מוצרים'],
      ['payments','תשלומים'],
      ['financial','דוחות כספיים'],
      ['company','דיווחי חברות'],
      ['copyright','זכויות יוצרים'],
      ['logs','לוגים'],
      ['report','דיווחים']
    ];

    document.querySelectorAll('a').forEach(function(a){
      var href = (a.getAttribute('href') || '').toLowerCase();
      var text = txt(a);

      if (text && text.length > 2) return;

      for (var i=0; i<map.length; i++){
        if (href.includes(map[i][0])) {
          var span = a.querySelector('span');
          if (span) span.textContent = map[i][1];
          else a.appendChild(document.createTextNode(' ' + map[i][1]));
          break;
        }
      }
    });
  }

  function fix(){
    fixSelects();
    fixFilterButtons();
    fixSidebar();
  }

  window.addEventListener('DOMContentLoaded', fix);
  window.addEventListener('load', fix);
  setTimeout(fix, 300);
  setTimeout(fix, 1000);
  setTimeout(fix, 2000);
})();
`;

fs.writeFileSync(path.join(jsDir, "admin-text-stabilizer.js"), adminFix, "utf8");
console.log("Created admin-text-stabilizer.js");

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  if (!html.includes("/js/safe-language-switcher.js")) {
    html = html.replace(/<\/body>/i, '<script src="/js/safe-language-switcher.js"></script>\n</body>');
  }

  const lower = filePath.toLowerCase();
  if ((lower.includes("admin") || html.includes("ADMIN PANEL")) && !html.includes("/js/admin-text-stabilizer.js")) {
    html = html.replace(/<\/body>/i, '<script src="/js/admin-text-stabilizer.js"></script>\n</body>');
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Patched:", filePath);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html")) patchHtml(full);
  });
}

walk(publicDir);

console.log("");
console.log("DONE - language/admin UI stabilized");
console.log("Now run: Ctrl + C, npm start, then Ctrl + F5");
