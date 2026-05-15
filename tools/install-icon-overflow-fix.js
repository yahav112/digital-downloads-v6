
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

const cssDir = path.join(publicDir, "css");
const jsDir = path.join(publicDir, "js");

if (!fs.existsSync(cssDir)) fs.mkdirSync(cssDir, { recursive: true });
if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });

fs.copyFileSync(
path.join(__dirname, "icon-overflow-fix.css"),
path.join(cssDir, "icon-overflow-fix.css")
);

fs.copyFileSync(
path.join(__dirname, "icon-overflow-fix.js"),
path.join(jsDir, "icon-overflow-fix.js")
);

function patch(file){

let html = fs.readFileSync(file, "utf8");

if(!html.includes("icon-overflow-fix.css")){
html = html.replace(
"</head>",
'<link rel="stylesheet" href="/css/icon-overflow-fix.css">\n</head>'
);
}

if(!html.includes("icon-overflow-fix.js")){
html = html.replace(
"</body>",
'<script src="/js/icon-overflow-fix.js"></script>\n</body>'
);
}

fs.writeFileSync(file, html, "utf8");
console.log("Updated:", file);
}

function walk(dir){

fs.readdirSync(dir).forEach(item => {

const full = path.join(dir, item);
const stat = fs.statSync(full);

if(stat.isDirectory()){
walk(full);
}else if(item.endsWith(".html")){
patch(full);
}

});

}

walk(publicDir);

console.log("DONE");
