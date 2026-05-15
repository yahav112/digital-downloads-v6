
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
