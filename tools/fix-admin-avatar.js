const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");

if (!fs.existsSync(jsDir)) {
    fs.mkdirSync(jsDir, { recursive: true });
}

const fixCode = `
(function(){

function fixAvatars(){

document.querySelectorAll("img").forEach(function(img){

img.onerror = function(){
this.onerror = null;
this.src = "/images/default-avatar.png";
};

if(
!img.src ||
img.src.includes("undefined") ||
img.src.includes("null")
){
img.src = "/images/default-avatar.png";
}

});

}

window.addEventListener("load", fixAvatars);
setTimeout(fixAvatars, 1000);

})();
`;

fs.writeFileSync(
path.join(jsDir, "admin-avatar-fix.js"),
fixCode,
"utf8"
);

function patchHtml(file){

let html = fs.readFileSync(file, "utf8");

if(!html.includes("admin-avatar-fix.js")){

html = html.replace(
"</body>",
'<script src="/js/admin-avatar-fix.js"></script>\n</body>'
);

fs.writeFileSync(file, html, "utf8");

}

}

function walk(dir){

fs.readdirSync(dir).forEach(item => {

const full = path.join(dir, item);

if(fs.statSync(full).isDirectory()){
walk(full);
}else if(full.endsWith(".html")){
patchHtml(full);
}

});

}

walk(publicDir);

console.log("DONE");
console.log("Restart server:");
console.log("CTRL + C");
console.log("npm start");
