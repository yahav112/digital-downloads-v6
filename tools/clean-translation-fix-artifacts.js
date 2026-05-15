const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}

const badRefs = [
  '/js/remove-broken-bidi-artifact.js',
  '/js/bidi-professional-fix.js',
  '/js/bidi-professional-fix.css',
  '/js/final-two-issues-fix.js',
  '/js/final-two-issues-fix.css',
  '/js/simple-clean-fix.js',
  '/js/simple-clean-fix.css',
  '/js/clean-final-ui-fix.js',
  '/js/clean-final-ui-fix.css',
  '/js/header-logo-translation-layout-fix.js',
  '/toggle-position-fix.css',
  '/js/rights-submit-button-only-fix.js',
  '/js/rights-submit-button-only-fix.css'
];

const badFiles = [
  'remove-broken-bidi-artifact.js',
  'bidi-professional-fix.js',
  'bidi-professional-fix.css',
  'final-two-issues-fix.js',
  'final-two-issues-fix.css',
  'simple-clean-fix.js',
  'simple-clean-fix.css',
  'clean-final-ui-fix.js',
  'clean-final-ui-fix.css',
  'header-logo-translation-layout-fix.js',
  'toggle-position-fix.css',
  'rights-submit-button-only-fix.js',
  'rights-submit-button-only-fix.css'
];

function esc(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  badRefs.forEach(ref => {
    const e = esc(ref);
    html = html.replace(new RegExp('\\s*<script\\s+src=["\\']' + e + '["\\']\\s*><\\/script>\\s*', 'gi'), '\n');
    html = html.replace(new RegExp('\\s*<link\\s+rel=["\\']stylesheet["\\']\\s+href=["\\']' + e + '["\\']\\s*\\/?>\\s*', 'gi'), '\n');
  });

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('נוקה:', filePath);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith('.html')) patchHtml(full);
  });
}

walk(publicDir);

badFiles.forEach(name => {
  const candidates = [
    path.join(jsDir, name),
    path.join(publicDir, name)
  ];

  candidates.forEach(full => {
    if (fs.existsSync(full)) {
      const disabled = full + '.disabled';
      try {
        fs.renameSync(full, disabled);
        console.log('נוטרל:', disabled);
      } catch (e) {
        console.log('לא הצלחתי לנטרל:', full);
      }
    }
  });
});

console.log('');
console.log('DONE - נוקו קבצי התיקון שיכולים ליצור את הסימנים בצד.');
console.log('עכשיו תריץ Ctrl + C ואז npm start ואז Ctrl + F5');
