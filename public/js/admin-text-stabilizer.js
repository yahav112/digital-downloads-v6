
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
