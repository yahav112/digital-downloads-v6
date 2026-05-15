const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const target = path.join(root, 'public', 'js', 'auto-interface-language.js');

if (!fs.existsSync(target)) {
    console.error('לא נמצא הקובץ: public/js/auto-interface-language.js');
    process.exit(1);
}

let content = fs.readFileSync(target, 'utf8');

const marker = '/* FINAL_BROKEN_TEXT_FIX */';

if (!content.includes(marker)) {
    content += `

${marker}
setInterval(() => {
    document.querySelectorAll("div,span,p").forEach(el => {
        const txt = (el.innerText || "").trim();

        if (
            txt === "\\\\ח" ||
            txt === "ח\\\\" ||
            txt === "/ח" ||
            txt === "ח/" ||
            txt === "\\\\n" ||
            txt === "n\\\\"
        ) {
            el.style.display = "none";
        }
    });
}, 1000);
`;

    fs.writeFileSync(target, content, 'utf8');
    console.log('התיקון נוסף בהצלחה.');
} else {
    console.log('התיקון כבר קיים.');
}

console.log('');
console.log('עכשיו תריץ מחדש:');
console.log('Ctrl + C');
console.log('npm start');
console.log('Ctrl + F5');
