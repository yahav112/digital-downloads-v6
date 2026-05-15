
(function(){
  function isProtected(el){
    if (!el) return true;

    if (
      el.closest('#floating-language-switcher') ||
      el.closest('#sidebar-language-switcher') ||
      el.closest('#auto-language-switcher') ||
      el.closest('#login-force-lang-switcher')
    ) return true;

    const id = (el.id || '').toLowerCase();
    const cls = (el.className || '').toString().toLowerCase();

    if (
      id.includes('language') ||
      id.includes('lang') ||
      id.includes('report') ||
      id.includes('rights') ||
      id.includes('login') ||
      cls.includes('language') ||
      cls.includes('lang') ||
      cls.includes('report') ||
      cls.includes('rights') ||
      cls.includes('login')
    ) return true;

    if (el.querySelector && el.querySelector('input,button,a,img,svg,form,textarea,select')) return true;

    return false;
  }

  function looksLikeBrokenArtifact(el){
    if (isProtected(el)) return false;

    const style = window.getComputedStyle(el);
    const pos = style.position;
    if (pos !== 'fixed' && pos !== 'absolute') return false;

    const txt = (el.innerText || el.textContent || '').trim();

    const rect = el.getBoundingClientRect();
    const tiny = rect.width <= 80 && rect.height <= 60;

    const badTexts = ['וח','\\ח','ח\\','/ח','ח/','n\\','\\n','h\\','\\h','/h','h/'];

    if (badTexts.includes(txt)) return true;

    if (txt.length <= 3 && tiny) return true;

    // אלמנט ריק קטן בצד המסך
    if (txt.length === 0 && tiny) return true;

    return false;
  }

  function cleanArtifacts(){
    document.querySelectorAll('body > div, body > span, body > p, div, span, p').forEach(function(el){
      if (looksLikeBrokenArtifact(el)) {
        el.classList.add('final-artifact-hidden');
        el.style.display = 'none';
        el.style.visibility = 'hidden';
        el.style.opacity = '0';
        el.innerHTML = '';
      }
    });
  }

  function fixLoginOrder(){
    const path = window.location.pathname.toLowerCase();
    if (!path.includes('login')) return;

    const card = document.querySelector('.login-card, .auth-card, form');
    if (!card) return;

    // שומר על שדות תקינים ולא נותן להם לצאת מהכרטיס
    card.querySelectorAll('input').forEach(function(input){
      input.style.width = '100%';
      input.style.boxSizing = 'border-box';
      input.style.display = 'block';
    });
  }

  function run(){
    cleanArtifacts();
    fixLoginOrder();
    document.documentElement.style.overflowX = 'hidden';
    if (document.body) document.body.style.overflowX = 'hidden';
  }

  window.addEventListener('DOMContentLoaded', function(){
    run();
    setTimeout(run, 300);
    setTimeout(run, 1000);
    setInterval(run, 1200);
  });

  window.addEventListener('load', run);

  document.addEventListener('click', function(){
    setTimeout(run, 100);
    setTimeout(run, 500);
  });
})();
