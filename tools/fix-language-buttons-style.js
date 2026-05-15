const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const langFile = path.join(root, 'public', 'js', 'auto-interface-language.js');

if (!fs.existsSync(langFile)) {
  console.error('לא נמצא הקובץ: public/js/auto-interface-language.js');
  console.error('קודם תתקין את קובץ החלפת השפה האוטומטי.');
  process.exit(1);
}

let js = fs.readFileSync(langFile, 'utf8');

const fixCode = `
    // תיקון עיצוב לכפתורי שפה
    box.style.minWidth = "210px";
    box.style.justifyContent = "center";
    box.style.alignItems = "center";

    setTimeout(function(){
      var buttons = box.querySelectorAll("button");
      buttons.forEach(function(btn){
        btn.style.minWidth = "92px";
        btn.style.height = "42px";
        btn.style.padding = "9px 14px";
        btn.style.textAlign = "center";
        btn.style.whiteSpace = "nowrap";
        btn.style.overflow = "visible";
        btn.style.lineHeight = "1.2";
        btn.style.fontSize = "16px";
        btn.style.direction = "ltr";
        btn.style.unicodeBidi = "plaintext";
      });

      var heButton = box.querySelector("[data-lang-btn='he']");
      if (heButton) {
        heButton.textContent = "עברית";
        heButton.style.direction = "rtl";
        heButton.style.fontFamily = "Arial, sans-serif";
      }

      var enButton = box.querySelector("[data-lang-btn='en']");
      if (enButton) {
        enButton.textContent = "English";
        enButton.style.direction = "ltr";
        enButton.style.fontFamily = "Arial, sans-serif";
      }
    }, 0);
`;

if (js.includes('תיקון עיצוב לכפתורי שפה')) {
  console.log('התיקון כבר קיים.');
} else {
  if (js.includes('document.body.appendChild(box);')) {
    js = js.replace('document.body.appendChild(box);', 'document.body.appendChild(box);' + fixCode);
  } else {
    console.error('לא מצאתי את המקום להכניס את התיקון.');
    process.exit(1);
  }

  fs.writeFileSync(langFile, js, 'utf8');
  console.log('תוקן בהצלחה:', langFile);
}

console.log('עכשיו תריץ:');
console.log('Ctrl + C');
console.log('npm start');
console.log('ובדפדפן Ctrl + F5');
