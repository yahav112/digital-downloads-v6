let currentLanguage = localStorage.getItem('siteLanguage') || 'he';

async function loadLanguage(lang) {
  try {
    currentLanguage = lang;
    localStorage.setItem('siteLanguage', lang);
    const response = await fetch('/lang/' + lang + '.json?ts=' + Date.now());
    const t = await response.json();

    document.querySelectorAll('[data-lang]').forEach(el => {
      const key = el.getAttribute('data-lang');
      if (t[key]) el.innerText = t[key];
    });

    document.querySelectorAll('[data-lang-placeholder]').forEach(el => {
      const key = el.getAttribute('data-lang-placeholder');
      if (t[key]) el.setAttribute('placeholder', t[key]);
    });

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    if (document.body) document.body.dir = lang === 'he' ? 'rtl' : 'ltr';
  } catch (err) {
    console.error('Language load failed:', err);
  }
}

function addLanguageSwitcher() {
  if (document.getElementById('language-switcher')) return;
  const div = document.createElement('div');
  div.id = 'language-switcher';
  div.style.position = 'fixed';
  div.style.right = '18px';
  div.style.bottom = '78px';
  div.style.zIndex = '99999';
  div.style.display = 'flex';
  div.style.gap = '8px';
  div.innerHTML = `
    <button onclick="loadLanguage('he')" style="padding:8px 12px;border-radius:10px;border:0;cursor:pointer;background:#e5e7eb">עברית</button>
    <button onclick="loadLanguage('en')" style="padding:8px 12px;border-radius:10px;border:0;cursor:pointer;background:#e5e7eb">English</button>
  `;
  document.body.appendChild(div);
}
window.addEventListener('DOMContentLoaded', () => {
  addLanguageSwitcher();
  loadLanguage(currentLanguage);
});
