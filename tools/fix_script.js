# fix_script.js

```javascript
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(jsDir)) {
    fs.mkdirSync(jsDir, { recursive: true });
}

const css = `
html, body {
    overflow-x: hidden !important;
    max-width: 100vw !important;
}

.fix-hidden-broken {
    display: none !important;
}

input[type="checkbox"]{
    width:16px !important;
    height:16px !important;
    appearance:auto !important;
    -webkit-appearance:checkbox !important;
    border-radius:3px !important;
}
`;

const js = `
(function(){

function removeBrokenText(){
    document.querySelectorAll('div,span,p,label').forEach(function(el){

        if(el.children.length > 0) return;

        const txt = (el.innerText || '').trim();

        if(
            txt === '\\\\\\\\ח' ||
            txt === 'ח\\\\\\\\' ||
            txt === '/ח' ||
            txt === 'ח/' ||
            txt === '\\\\\\\\n' ||
            txt === 'n\\\\\\\\'
        ){
            el.classList.add('fix-hidden-broken');
            el.innerHTML = '';
        }
    });
}

function fixCheckbox(){
    document.querySelectorAll('input[type="checkbox"]').forEach(function(cb){
        cb.style.width = '16px';
        cb.style.height = '16px';
        cb.style.appearance = 'auto';
        cb.style.webkitAppearance = 'checkbox';
    });
}

function run(){
    removeBrokenText();
    fixCheckbox();
}

window.addEventListener('load', run);
setInterval(run, 1000);

})();
`;

fs.writeFileSync(path.join(jsDir, 'simple-clean-fix.css'), css, 'utf8');
fs.writeFileSync(path.join(jsDir, 'simple-clean-fix.js'), js, 'utf8');

function patch(file){
    let html = fs.readFileSync(file, 'utf8');

    if(!html.includes('simple-clean-fix.css')){
        html = html.replace('</head>','<link rel="stylesheet" href="/js/simple-clean-fix.css">\n</head>');
    }

    if(!html.includes('simple-clean-fix.js')){
        html = html.replace('</body>','<script src="/js/simple-clean-fix.js"></script>\n</body>');
    }

    fs.writeFileSync(file, html, 'utf8');
}

function walk(dir){
    fs.readdirSync(dir).forEach(function(item){
        const full = path.join(dir,item);

        if(fs.statSync(full).isDirectory()){
            walk(full);
        } else if(full.endsWith('.html')){
            patch(full);
        }
    });
}

walk(publicDir);

console.log('DONE');
```

## איך להשתמש

1. צור קובץ בשם:

```text
fix_script.js
```

2. תדביק לתוכו את כל הקוד.

3. שמור אותו בתוך:

```text
C:\digital-downloads\tools
```

4. פתח CMD בתוך:

```text
C:\digital-downloads
```

5. תריץ:

```text
node tools\fix_script.js
```

6. אחרי שמופיע:

```text
DONE
```

תעשה:

```text
npm start
```
