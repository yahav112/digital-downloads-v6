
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
