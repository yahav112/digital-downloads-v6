
(function(){

function isBrokenText(txt){
  if(!txt) return false;
  txt = txt.trim();

  const bad = [
    "\\\\ח",
    "ח\\\\",
    "/ח",
    "ח/",
    "\\\\n",
    "\\",
    "/n",
    "n/",
    "\\\\h",
    "h\\\\",
    "/h",
    "h/"
  ];

  if (bad.includes(txt)) return true;
  if (txt.length <= 3 && /[\\/]/.test(txt) && /[A-Za-zא-ת]/.test(txt)) return true;

  return false;
}

function removeBrokenText(){
  document.querySelectorAll('div,span,p,label,b,strong,i,em').forEach(function(el){
    if(el.children && el.children.length > 0) return;

    const txt = (el.innerText || el.textContent || '').trim();

    if(isBrokenText(txt)){
      el.classList.add('fix-hidden-broken');
      el.style.display = 'none';
      el.style.visibility = 'hidden';
      el.style.opacity = '0';
      el.innerHTML = '';
    }
  });
}

function fixCheckbox(){
  document.querySelectorAll('input[type="checkbox"]').forEach(function(cb){
    cb.style.width = '16px';
    cb.style.height = '16px';
    cb.style.minWidth = '16px';
    cb.style.minHeight = '16px';
    cb.style.maxWidth = '16px';
    cb.style.maxHeight = '16px';
    cb.style.appearance = 'auto';
    cb.style.webkitAppearance = 'checkbox';
    cb.style.borderRadius = '3px';
    cb.style.position = 'static';
    cb.style.transform = 'none';
    cb.style.right = 'auto';
    cb.style.left = 'auto';
    cb.style.top = 'auto';
    cb.style.bottom = 'auto';
    cb.style.margin = '0 8px';
  });
}

function run(){
  removeBrokenText();
  fixCheckbox();
  document.documentElement.style.overflowX = 'hidden';
  if(document.body) document.body.style.overflowX = 'hidden';
}

window.addEventListener('DOMContentLoaded', function(){
  run();
  setInterval(run, 1000);
});

window.addEventListener('load', run);
document.addEventListener('click', function(){
  setTimeout(run, 100);
  setTimeout(run, 500);
});

})();
