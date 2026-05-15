const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const file = path.join(root, 'public', 'js', 'auto-interface-language.js');

if (!fs.existsSync(file)) {
  console.error('לא נמצא: public/js/auto-interface-language.js');
  process.exit(1);
}

let js = fs.readFileSync(file, 'utf8');

const patch = `

// MOVE LANGUAGE BUTTONS TO SIDEBAR
(function(){
  function findSidebar(){
    return document.querySelector('.sidebar') ||
           document.querySelector('aside') ||
           document.querySelector('nav') ||
           document.querySelector('[class*="side"]') ||
           document.querySelector('[class*="menu"]');
  }

  function createSidebarLanguageButtons(){
    var oldFloating = document.getElementById('floating-language-switcher');
    if (oldFloating) oldFloating.remove();

    var oldAuto = document.getElementById('auto-language-switcher');
    if (oldAuto) oldAuto.remove();

    var oldLogin = document.getElementById('login-force-lang-switcher');
    if (oldLogin) oldLogin.remove();

    if (document.getElementById('sidebar-language-switcher')) return;

    var sidebar = findSidebar();
    if (!sidebar) {
      setTimeout(createSidebarLanguageButtons, 500);
      return;
    }

    var box = document.createElement('div');
    box.id = 'sidebar-language-switcher';
    box.style.display = 'flex';
    box.style.gap = '8px';
    box.style.justifyContent = 'center';
    box.style.alignItems = 'center';
    box.style.margin = '12px 10px';
    box.style.padding = '8px';
    box.style.direction = 'ltr';

    box.innerHTML =
      '<button id="sidebar-lang-he" type="button">עברית</button>' +
      '<button id="sidebar-lang-en" type="button">English</button>';

    if (!document.getElementById('sidebar-language-switcher-style')) {
      var style = document.createElement('style');
      style.id = 'sidebar-language-switcher-style';
      style.innerHTML =
        '#sidebar-language-switcher button{min-width:76px!important;height:36px!important;padding:7px 10px!important;border:0!important;border-radius:10px!important;background:#e5e7eb!important;color:#111827!important;font-family:Arial,sans-serif!important;font-size:14px!important;font-weight:bold!important;cursor:pointer!important;box-shadow:none!important;white-space:nowrap!important;text-align:center!important;}#sidebar-language-switcher button:hover{background:#ffffff!important;}';
      document.head.appendChild(style);
    }

    var logout = Array.from(sidebar.querySelectorAll('button,a,div')).find(function(el){
      var t = (el.textContent || '').trim();
      return t.includes('יציאה') || t.includes('Logout');
    });

    if (logout && logout.parentElement) {
      logout.parentElement.insertBefore(box, logout);
    } else {
      sidebar.appendChild(box);
    }

    document.getElementById('sidebar-lang-he').onclick = function(){
      localStorage.setItem('interface_language','he');
      localStorage.setItem('site_lang','he');
      if (window.setInterfaceLanguage) window.setInterfaceLanguage('he');
      else location.reload();
    };

    document.getElementById('sidebar-lang-en').onclick = function(){
      localStorage.setItem('interface_language','en');
      localStorage.setItem('site_lang','en');
      if (window.setInterfaceLanguage) window.setInterfaceLanguage('en');
      else location.reload();
    };
  }

  window.addEventListener('DOMContentLoaded', function(){
    setTimeout(createSidebarLanguageButtons, 300);
    setTimeout(createSidebarLanguageButtons, 900);
    setTimeout(createSidebarLanguageButtons, 1800);
  });

  window.addEventListener('load', function(){
    setTimeout(createSidebarLanguageButtons, 500);
    if(document.body){
      var obs = new MutationObserver(function(){
        setTimeout(createSidebarLanguageButtons, 200);
      });
      obs.observe(document.body, {childList:true, subtree:true});
    }
  });
})();
`;

if (!js.includes('MOVE LANGUAGE BUTTONS TO SIDEBAR')) {
  js += patch;
  fs.writeFileSync(file, js, 'utf8');
  console.log('כפתורי השפה הועברו ל-sidebar.');
} else {
  console.log('התיקון כבר קיים.');
}

console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
