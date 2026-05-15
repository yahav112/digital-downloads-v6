const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");
const imagesDir = path.join(publicDir, "images");

if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });

const fixPath = path.join(jsDir, "admin-avatar-fix.js");

const code = `
(function(){

function applyDefaultAvatars(){

document.querySelectorAll("img").forEach(function(img){

const bad =
!img.src ||
img.src.includes("undefined") ||
img.src.includes("null") ||
img.naturalWidth === 0;

if(bad){
img.src = "/images/default-avatar.png";
}

img.onerror = function(){
this.onerror = null;
this.src = "/images/default-avatar.png";
};

});

document.querySelectorAll(".avatar,.profile-avatar,.user-avatar").forEach(function(el){

const bg = window.getComputedStyle(el).backgroundImage;

if(
!bg ||
bg === "none" ||
bg.includes("undefined") ||
bg.includes("null")
){
el.style.backgroundImage = "url('/images/default-avatar.png')";
el.style.backgroundSize = "cover";
el.style.backgroundPosition = "center";
}

});

}

window.addEventListener("DOMContentLoaded", applyDefaultAvatars);
window.addEventListener("load", applyDefaultAvatars);

setTimeout(applyDefaultAvatars, 500);
setInterval(applyDefaultAvatars, 3000);

})();
`;

fs.writeFileSync(fixPath, code, "utf8");

function patch(file){

let html = fs.readFileSync(file, "utf8");

if(!html.includes("admin-avatar-fix.js")){

html = html.replace(
"</body>",
'<script src="/js/admin-avatar-fix.js"></script>\\n</body>'
);

fs.writeFileSync(file, html, "utf8");
console.log("Updated:", file);

}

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

console.log("DONE - admin avatar fixed");
console.log("Restart server:");
console.log("CTRL + C");
console.log("npm start");
`;

fs.writeFileSync(fixPath, code, "utf8");
console.log("DONE");
