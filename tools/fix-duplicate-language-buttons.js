const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const autoFile = path.join(publicDir, 'js', 'auto-interface-language.js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

// 1) מסיר מכל HTML את הסקריפט הישן /js/language.js כדי שלא יהיו שני כפתורי שפה
function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  html = html.replace(/\s*<script\s+src=["']\/js\/language\.js["']\s*><\/script>\\n/gi, '\n');
  html = html.replace(/\s*<script\s+src=["']\/js\/language\.js["']\s*><\/script>\s*/gi, '\n');

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('הוסר language.js מ:', filePath);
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

// 2) מוסיף הגנה בקובץ החדש: אם נשאר כפתור ישן בדף, הוא יימחק אוטומטית
if (fs.existsSync(autoFile)) {
  let js = fs.readFileSync(autoFile, 'utf8');

  const fix = `
  // מחיקת כפתור שפה ישן אם קיים
  var oldLangSwitcher = document.getElementById("language-switcher");
  if (oldLangSwitcher && oldLangSwitcher.id !== "auto-language-switcher") {
    oldLangSwitcher.remove();
  }
`;

  if (!js.includes('מחיקת כפתור שפה ישן אם קיים')) {
    if (js.includes('function addSwitcher() {')) {
      js = js.replace('function addSwitcher() {', 'function addSwitcher() {' + fix);
      fs.writeFileSync(autoFile, js, 'utf8');
      console.log('תוקן auto-interface-language.js');
    } else {
      console.log('לא מצאתי function addSwitcher בקובץ החדש, דילוג.');
    }
  } else {
    console.log('התיקון כבר קיים בקובץ החדש.');
  }
} else {
  console.log('לא נמצא public/js/auto-interface-language.js — דילוג על תיקון JS.');
}

console.log('');
console.log('סיום תיקון כפילות כפתורי שפה.');
console.log('עכשיו תריץ:');
console.log('Ctrl + C');
console.log('npm start');
console.log('Ctrl + F5 בדפדפן');
