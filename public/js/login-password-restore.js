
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

    var bad = ['וח','\\ח','ח\\','/ח','ח/','n\\','\\n','h\\','\\h','/h','h/'];
    if (bad.includes(txt)) return true;

    if (txt.length <= 4 && /[\\/]/.test(txt) && /[A-Za-zא-ת]/.test(txt)) return true;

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
