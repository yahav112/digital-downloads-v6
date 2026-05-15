const fs = require('fs');
const path = require('path');

const cssFile = path.join(__dirname, '..', 'public', 'js', 'simple-clean-fix.css');

if (!fs.existsSync(cssFile)) {
  console.log('simple-clean-fix.css not found');
  process.exit(1);
}

let css = fs.readFileSync(cssFile, 'utf8');

css = css.replace(/input\[type="checkbox"\][\s\S]*?\}\s*/g, '');

fs.writeFileSync(cssFile, css, 'utf8');

console.log('CHECKBOX FIXED');
