const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');
const langDir = path.join(publicDir, 'lang');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

const translationRefs = [
  '/js/language.js',
  '/js/auto-interface-language.js',
  '/js/login-translation-force.js',
  '/js/sidebar-rtl-ltr-fix.js',
  '/js/header-logo-translation-layout-fix.js',
  '/js/bidi-professional-fix.js',
  '/js/remove-broken-bidi-artifact.js',
  '/js/simple-clean-fix.js',
  '/js/clean-final-ui-fix.js',
  '/js/final-two-issues-fix.js',
  '/js/final-ui-polish-fix.js',
  '/js/login-password-restore.js',
  '/js/final-clean-fix.js',
  '/js/safe-brand-text-fix.js',
  '/js/final-language-fix.js',
  '/js/sidebar-rtl-ltr-fix.css',
  '/js/bidi-professional-fix.css',
  '/js/simple-clean-fix.css',
  '/js/clean-final-ui-fix.css',
  '/js/final-two-issues-fix.css',
  '/js/final-ui-polish-fix.css',
  '/js/login-password-restore.css',
  '/js/final-clean-fix.css',
  '/toggle-position-fix.css'
];

const filesToDisable = [
  'language.js',
  'auto-interface-language.js',
  'login-translation-force.js',
  'sidebar-rtl-ltr-fix.js',
  'header-logo-translation-layout-fix.js',
  'bidi-professional-fix.js',
  'remove-broken-bidi-artifact.js',
  'simple-clean-fix.js',
  'clean-final-ui-fix.js',
  'final-two-issues-fix.js',
  'final-ui-polish-fix.js',
  'login-password-restore.js',
  'final-clean-fix.js',
  'safe-brand-text-fix.js',
  'final-language-fix.js',
  'sidebar-rtl-ltr-fix.css',
  'bidi-professional-fix.css',
  'simple-clean-fix.css',
  'clean-final-ui-fix.css',
  'final-two-issues-fix.css',
  'final-ui-polish-fix.css',
  'login-password-restore.css',
  'final-clean-fix.css',
  'toggle-position-fix.css'
];

function esc(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  translationRefs.forEach(ref => {
    const e = esc(ref);
    html = html.replace(new RegExp('\\s*<script\\s+src=["\\']' + e + '["\\']\\s*><\\/script>\\s*', 'gi'), '\n');
    html = html.replace(new RegExp('\\s*<link\\s+rel=["\\']stylesheet["\\']\\s+href=["\\']' + e + '["\\']\\s*\\/?>\\s*', 'gi'), '\n');
  });

  html = html.replace(/\s*<div[^>]*id=["']language-switcher["'][\s\S]*?<\/div>\s*/gi, '\n');
  html = html.replace(/\s*<div[^>]*id=["']auto-language-switcher["'][\s\S]*?<\/div>\s*/gi, '\n');
  html = html.replace(/\s*<div[^>]*id=["']floating-language-switcher["'][\s\S]*?<\/div>\s*/gi, '\n');
  html = html.replace(/\s*<div[^>]*id=["']sidebar-language-switcher["'][\s\S]*?<\/div>\s*/gi, '\n');
  html = html.replace(/\s*<div[^>]*id=["']login-force-lang-switcher["'][\s\S]*?<\/div>\s*/gi, '\n');

  ['language-button-shadow-fix','rights-report-button-style-fix','rights-submit-button-fix','rights-report-button-text-fix','rights-submit-button-text-fix'].forEach(id => {
    html = html.replace(new RegExp('\\s*<style[^>]*id=["\\']' + id + '["\\'][\\s\\S]*?<\\/style>\\s*', 'gi'), '\n');
    html = html.replace(new RegExp('\\s*<script[^>]*id=["\\']' + id + '["\\'][\\s\\S]*?<\\/script>\\s*', 'gi'), '\n');
  });

  html = html.replace(/\\n\s*<\/body>/g, '\n</body>');

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('נוקה HTML:', filePath);
  }
}

function walkHtml(dir) {
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walkHtml(full);
    else if (item.toLowerCase().endsWith('.html')) cleanHtml(full);
  });
}

walkHtml(publicDir);

filesToDisable.forEach(name => {
  [path.join(jsDir, name), path.join(publicDir, name)].forEach(full => {
    if (fs.existsSync(full)) {
      const disabled = full + '.disabled';
      try {
        fs.renameSync(full, disabled);
        console.log('נוטרל:', disabled);
      } catch (e) {
        console.log('לא הצלחתי לנטרל:', full, e.message);
      }
    }
  });
});

if (fs.existsSync(langDir)) {
  fs.readdirSync(langDir).forEach(item => {
    const full = path.join(langDir, item);
    if (fs.statSync(full).isFile() && !full.endsWith('.disabled')) {
      try {
        fs.renameSync(full, full + '.disabled');
        console.log('נוטרל קובץ שפה:', full + '.disabled');
      } catch(e) {}
    }
  });
}

console.log('');
console.log('DONE - כל מערכת התרגום נוטרלה ונוקתה מה-HTML.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
