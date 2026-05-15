const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const badJs = path.join(publicDir, 'js', 'header-logo-translation-layout-fix.js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  // מסיר את הקובץ ששבר את ה-layout
  html = html.replace(/\s*<script\s+src=["']\/js\/header-logo-translation-layout-fix\.js["']\s*><\/script>\s*/gi, '\n');

  // מסיר CSS/JS שהוזרקו אם קיימים
  html = html.replace(/\s*<style id=["']rights-submit-button-fix["'][\s\S]*?<\/style>\s*/gi, '\n');
  html = html.replace(/\s*<script id=["']rights-submit-button-text-fix["'][\s\S]*?<\/script>\s*/gi, '\n');

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('נוקה:', filePath);
  }
}

function walk(dir) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith('.html')) patchHtml(full);
  }
}

walk(publicDir);

// משנה שם לקובץ הבעייתי במקום למחוק, כדי שיהיה גיבוי
if (fs.existsSync(badJs)) {
  const backup = badJs + '.disabled';
  try {
    fs.renameSync(badJs, backup);
    console.log('הקובץ הבעייתי נוטרל:', backup);
  } catch (e) {
    console.log('לא הצלחתי לשנות שם לקובץ הבעייתי:', e.message);
  }
}

// מוסיף תיקון עדין בלבד לטקסט מעורב, בלי לגעת ב-layout
const safeFix = path.join(publicDir, 'js', 'safe-brand-text-fix.js');
const safeCode = `
(function(){
  function getLang(){
    return localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || document.documentElement.lang || "he";
  }

  function fixBrandText(){
    var lang = getLang();

    document.querySelectorAll("*").forEach(function(el){
      if(el.children.length !== 0) return;

      var t = (el.textContent || "").trim();

      if(lang === "he"){
        if(t === "Digital הורדה" || t === "Digital Downloads"){
          el.textContent = "הורדות דיגיטליות";
        }
        if(t === "Approved"){
          el.textContent = "מאושר";
        }
      }

      if(lang === "en"){
        if(t === "הורדות דיגיטליות" || t === "Digital הורדה"){
          el.textContent = "Digital Downloads";
        }
        if(t === "מאושר"){
          el.textContent = "Approved";
        }
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    fixBrandText();
    setTimeout(fixBrandText, 300);
    setTimeout(fixBrandText, 1000);
  });

  document.addEventListener("click", function(){
    setTimeout(fixBrandText, 200);
  });
})();
`;

fs.writeFileSync(safeFix, safeCode, 'utf8');
console.log('נוצר תיקון עדין:', safeFix);

// מחבר את התיקון העדין לכל HTML
function addSafeFix(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/safe-brand-text-fix.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/safe-brand-text-fix.js"></script>\n</body>');
    } else {
      html += '\n<script src="/js/safe-brand-text-fix.js"></script>\n';
    }
  }

  if (html !== original) fs.writeFileSync(filePath, html, 'utf8');
}

walk(publicDir);
function walk2(dir) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk2(full);
    else if (item.toLowerCase().endsWith('.html')) addSafeFix(full);
  }
}
walk2(publicDir);

console.log('');
console.log('סיום. התיקון האגרסיבי נוטרל והוחלף בתיקון עדין.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
