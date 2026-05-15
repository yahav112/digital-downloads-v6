
(function(){

function fixBrokenIcons(){

document.querySelectorAll('*').forEach(function(el){

try {

const rect = el.getBoundingClientRect();

if(
(rect.left < -50 || rect.right > (window.innerWidth + 50)) &&
(
el.tagName === 'IMG' ||
el.tagName === 'SVG' ||
String(el.className).toLowerCase().includes('icon')
)
){
el.style.display = 'none';
}

} catch(e){}

});

}

window.addEventListener('load', fixBrokenIcons);
window.addEventListener('DOMContentLoaded', fixBrokenIcons);

setTimeout(fixBrokenIcons, 500);
setTimeout(fixBrokenIcons, 1500);
setInterval(fixBrokenIcons, 3000);

})();
