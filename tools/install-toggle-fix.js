const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');

function walk(dir) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const full = path.join(dir, file);
        const stat = fs.statSync(full);

        if (stat.isDirectory()) {
            walk(full);
        } else if (file.endsWith('.html')) {
            patchHtml(full);
        }
    }
}

function patchHtml(filePath) {
    let html = fs.readFileSync(filePath, 'utf8');

    if (!html.includes('toggle-position-fix.css')) {

        if (html.includes('</head>')) {
            html = html.replace(
                '</head>',
                '    <link rel="stylesheet" href="/toggle-position-fix.css">\n</head>'
            );
        } else {
            html = '<link rel="stylesheet" href="/toggle-position-fix.css">\n' + html;
        }

        fs.writeFileSync(filePath, html, 'utf8');
        console.log('Updated:', filePath);
    }
}

const cssTarget = path.join(publicDir, 'toggle-position-fix.css');

fs.copyFileSync(
    path.join(__dirname, 'toggle-position-fix.css'),
    cssTarget
);

walk(publicDir);

console.log('');
console.log('Toggle position fixed successfully.');
console.log('Run: npm start');
