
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
