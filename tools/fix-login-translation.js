const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const loginFile = path.join(root, 'public', 'login.html');
const jsFile = path.join(root, 'public', 'js', 'auto-interface-language.js');

if (!fs.existsSync(loginFile)) {
  console.error('לא נמצא public/login.html');
  process.exit(1);
}

if (!fs.existsSync(jsFile)) {
  console.error('לא נמצא public/js/auto-interface-language.js');
  console.error('קודם תתקין את מערכת השפה האוטומטית.');
  process.exit(1);
}

let html = fs.readFileSync(loginFile, 'utf8');

html = html.replace(/\s*<script\s+src=["']\/js\/language\.js["']\s*><\/script>\s*/gi, '\n');

if (!html.includes('/js/auto-interface-language.js')) {
  if (html.toLowerCase().includes('</body>')) {
    html = html.replace(/<\/body>/i, '<script src="/js/auto-interface-language.js"></script>\n</body>');
  } else {
    html += '\n<script src="/js/auto-interface-language.js"></script>\n';
  }
}

fs.writeFileSync(loginFile, html, 'utf8');
console.log('login.html חובר למערכת התרגום');

let js = fs.readFileSync(jsFile, 'utf8');

const extraPairs = [
  ['התחבר לחשבון שלך', 'Login to your account'],
  ['התחבר', 'Login'],
  ['כניסה', 'Login'],
  ['אין לך חשבון?', 'Don\\'t have an account?'],
  ['יש לך חשבון?', 'Already have an account?'],
  ['צור חשבון', 'Create Account'],
  ['אימייל', 'Email'],
  ['סיסמה', 'Password'],
  ['שם משתמש', 'Username'],
  ['שכחת סיסמה?', 'Forgot Password?'],
  ['ברוך הבא', 'Welcome'],
  ['ברוכים הבאים', 'Welcome'],
  ['חזור לאתר', 'Back to Site']
];

function addPairToDictionary(jsText, he, en) {
  if (jsText.includes('"' + he + '":')) return jsText;
  const marker = 'en: {';
  const index = jsText.indexOf(marker);
  if (index === -1) return jsText;
  const insertAt = index + marker.length;
  const line = '\n      "' + he + '": "' + en.replace(/"/g, '\\"') + '",';
  return jsText.slice(0, insertAt) + line + jsText.slice(insertAt);
}

for (const pair of extraPairs) {
  js = addPairToDictionary(js, pair[0], pair[1]);
}

if (!js.includes('LOGIN_TRANSLATION_FIX_INSTALLED')) {
  const fix = `
// LOGIN_TRANSLATION_FIX_INSTALLED
setTimeout(function(){
  if (window.setInterfaceLanguage) {
    window.setInterfaceLanguage(localStorage.getItem("interface_language") || "he");
  }
}, 300);
`;
  js += '\n' + fix + '\n';
}

fs.writeFileSync(jsFile, js, 'utf8');
console.log('auto-interface-language.js עודכן למילים של דף התחברות');

console.log('');
console.log('סיום.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז בדפדפן Ctrl + F5');
