const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');
const loginHtml = path.join(publicDir, 'login.html');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

if (!fs.existsSync(loginHtml)) {
  console.error('לא נמצא public/login.html');
  process.exit(1);
}

if (!fs.existsSync(jsDir)) {
  fs.mkdirSync(jsDir, { recursive: true });
}

const cssPath = path.join(jsDir, 'login-password-restore.css');
const jsPath = path.join(jsDir, 'login-password-restore.js');

const css = `
/* LOGIN PASSWORD RESTORE - SAFE */
.login-card input[type="password"],
.auth-card input[type="password"],
form input[type="password"] {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
  width: 100% !important;
  min-height: 44px !important;
  height: auto !important;
  box-sizing: border-box !important;
  position: static !important;
  transform: none !important;
}

.login-password-restore-field {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
  width: 100% !important;
  margin-top: 12px !important;
  box-sizing: border-box !important;
}

.login-password-restore-label {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
  margin-bottom: 6px !important;
  font-weight: 600 !important;
  color: inherit !important;
}

.login-password-restore-input {
  width: 100% !important;
  min-height: 44px !important;
  padding: 12px 14px !important;
  border-radius: 12px !important;
  border: 1px solid rgba(255,255,255,.25) !important;
  background: rgba(255,255,255,.08) !important;
  color: inherit !important;
  box-sizing: border-box !important;
}

.final-artifact-hidden,
.clean-final-hidden,
.fix-hidden-broken {
  display: none !important;
}
`;

const js = `
(function(){
  function currentLang(){
    return localStorage.getItem('interface_language') ||
           localStorage.getItem('site_lang') ||
           document.documentElement.lang ||
           'he';
  }

  function findLoginForm(){
    var forms = Array.from(document.querySelectorAll('form'));
    var loginForm = forms.find(function(f){
      var txt = (f.innerText || '').toLowerCase();
      return txt.includes('login') || txt.includes('כניסה') || txt.includes('התחברות') || f.querySelector('input[type="email"]');
    });

    return loginForm || document.querySelector('.login-card form') || document.querySelector('.auth-card form') || document.querySelector('form');
  }

  function restorePasswordField(){
    var form = findLoginForm();
    if (!form) return;

    var email = form.querySelector('input[type="email"], input[name*="email" i]');
    var pass = form.querySelector('input[type="password"], input[name*="pass" i], input[name*="password" i]');

    if (pass) {
      pass.type = 'password';
      pass.style.display = 'block';
      pass.style.visibility = 'visible';
      pass.style.opacity = '1';
      pass.style.width = '100%';
      pass.style.minHeight = '44px';
      pass.style.position = 'static';
      pass.style.transform = 'none';
      pass.removeAttribute('hidden');
      return;
    }

    var lang = currentLang();
    var wrap = document.createElement('div');
    wrap.className = 'login-password-restore-field';

    var label = document.createElement('label');
    label.className = 'login-password-restore-label';
    label.textContent = lang === 'en' ? 'Password' : 'סיסמה';

    var input = document.createElement('input');
    input.className = 'login-password-restore-input';
    input.type = 'password';
    input.name = 'password';
    input.id = 'password';
    input.autocomplete = 'current-password';
    input.placeholder = lang === 'en' ? 'Password' : 'סיסמה';
    input.required = true;

    wrap.appendChild(label);
    wrap.appendChild(input);

    var submit = form.querySelector('button[type="submit"], input[type="submit"], button');
    if (submit) {
      form.insertBefore(wrap, submit);
    } else if (email && email.parentElement && email.parentElement.parentElement === form) {
      email.parentElement.insertAdjacentElement('afterend', wrap);
    } else if (email) {
      email.insertAdjacentElement('afterend', wrap);
    } else {
      form.appendChild(wrap);
    }
  }

  function isArtifactText(txt){
    if(!txt) return false;
    txt = txt.trim();

    var bad = ['וח','\\\\ח','ח\\\\','/ח','ח/','n\\\\','\\\\n','h\\\\','\\\\h','/h','h/'];
    if (bad.includes(txt)) return true;

    if (txt.length <= 4 && /[\\\\/]/.test(txt) && /[A-Za-zא-ת]/.test(txt)) return true;

    return false;
  }

  function cleanArtifacts(){
    document.querySelectorAll('body > div, body > span, body > p, div, span, p').forEach(function(el){
      if (el.closest('form') || el.closest('.login-card') || el.closest('.auth-card')) return;
      if (el.querySelector('input,button,a,form,textarea,select,img,svg')) return;

      var txt = (el.innerText || el.textContent || '').trim();
      var st = window.getComputedStyle(el);
      var rect = el.getBoundingClientRect();
      var tiny = rect.width <= 90 && rect.height <= 70;

      if (isArtifactText(txt) || (tiny && (st.position === 'fixed' || st.position === 'absolute') && txt.length <= 4)) {
        el.style.display = 'none';
        el.style.visibility = 'hidden';
        el.style.opacity = '0';
        el.innerHTML = '';
      }
    });
  }

  function run(){
    restorePasswordField();
    cleanArtifacts();
  }

  window.addEventListener('DOMContentLoaded', function(){
    run();
    setTimeout(run, 300);
    setTimeout(run, 1000);
    setInterval(run, 1500);
  });

  window.addEventListener('load', run);
  document.addEventListener('click', function(){
    setTimeout(run, 100);
    setTimeout(run, 600);
  });
})();
`;

fs.writeFileSync(cssPath, css, 'utf8');
fs.writeFileSync(jsPath, js, 'utf8');

let html = fs.readFileSync(loginHtml, 'utf8');
const original = html;

if (!html.includes('/js/login-password-restore.css')) {
  if (html.toLowerCase().includes('</head>')) {
    html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/js/login-password-restore.css">\n</head>');
  } else {
    html = '<link rel="stylesheet" href="/js/login-password-restore.css">\n' + html;
  }
}

if (!html.includes('/js/login-password-restore.js')) {
  if (html.toLowerCase().includes('</body>')) {
    html = html.replace(/<\/body>/i, '<script src="/js/login-password-restore.js"></script>\n</body>');
  } else {
    html += '\n<script src="/js/login-password-restore.js"></script>\n';
  }
}

if (html !== original) {
  fs.writeFileSync(loginHtml, html, 'utf8');
  console.log('עודכן:', loginHtml);
}

console.log('DONE');
