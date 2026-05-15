const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const jsDir = path.join(root, 'public', 'js');

if (!fs.existsSync(jsDir)) {
  fs.mkdirSync(jsDir, { recursive: true });
}

const file = path.join(jsDir, 'auto-interface-language.js');

if (!fs.existsSync(file)) {
  console.error('לא נמצא: public/js/auto-interface-language.js');
  process.exit(1);
}

let content = fs.readFileSync(file, 'utf8');

if (!content.includes('floating-language-switcher')) {

content += `

// FORCE LANGUAGE BUTTONS EVERYWHERE
(function(){

function createFloatingLanguageButtons(){

    if(document.getElementById("floating-language-switcher")){
        return;
    }

    const box = document.createElement("div");

    box.id = "floating-language-switcher";

    box.innerHTML = \`
        <button id="lang-he-btn">עברית</button>
        <button id="lang-en-btn">English</button>
    \`;

    box.style.position = "fixed";
    box.style.bottom = "20px";
    box.style.left = "20px";
    box.style.zIndex = "999999";
    box.style.display = "flex";
    box.style.gap = "10px";

    document.body.appendChild(box);

    const style = document.createElement("style");

    style.innerHTML = \`
        #floating-language-switcher{
            direction:ltr !important;
        }

        #floating-language-switcher button{
            background:#ffffff;
            color:#000000;
            border:none;
            border-radius:12px;
            padding:10px 18px;
            font-weight:bold;
            cursor:pointer;
            box-shadow:none !important;
            min-width:110px;
        }

        #floating-language-switcher button:hover{
            opacity:0.92;
        }
    \`;

    document.head.appendChild(style);

    document.getElementById("lang-he-btn").onclick = function(){
        localStorage.setItem("interface_language","he");
        location.reload();
    };

    document.getElementById("lang-en-btn").onclick = function(){
        localStorage.setItem("interface_language","en");
        location.reload();
    };
}

window.addEventListener("load", function(){
    setTimeout(createFloatingLanguageButtons, 500);
    setTimeout(createFloatingLanguageButtons, 1500);
});

})();
`;
}

fs.writeFileSync(file, content, 'utf8');

console.log('בוצע תיקון לכפתורי השפה.');
