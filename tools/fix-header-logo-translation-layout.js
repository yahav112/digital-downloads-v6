const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public. תריץ מתוך C:\\digital-downloads');
  process.exit(1);
}
if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });

const fixJsPath = path.join(jsDir, 'header-logo-translation-layout-fix.js');

const fixJs = `
(function(){
  const heFix = {
    "Digital הורדה": "הורדות דיגיטליות",
    "Digital Downloads": "הורדות דיגיטליות",
    "Download Store": "חנות הורדות",
    "Product Store": "חנות מוצרים",
    "Approved": "מאושר"
  };

  const enFix = {
    "הורדות דיגיטליות": "Digital Downloads",
    "חנות הורדות": "Download Store",
    "חנות מוצרים": "Product Store",
    "מאושר": "Approved"
  };

  function getLang(){
    return localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || document.documentElement.lang || "he";
  }

  function replaceText(root, dict){
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node){
        if(!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if(!p) return NodeFilter.FILTER_REJECT;
        if(["SCRIPT","STYLE","TEXTAREA","CODE","PRE"].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    while(walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function(n){
      let v = n.nodeValue;
      Object.keys(dict).sort((a,b)=>b.length-a.length).forEach(function(k){
        v = v.split(k).join(dict[k]);
      });
      if(v !== n.nodeValue) n.nodeValue = v;
    });
  }

  function findBrandBlocks(){
    const results = [];
    document.querySelectorAll("div, header, aside, nav, section").forEach(function(el){
      const txt = (el.textContent || "").trim();
      if(
        txt.includes("Digital Downloads") ||
        txt.includes("Digital הורדה") ||
        txt.includes("הורדות דיגיטליות") ||
        txt.includes("פלטפורמת הורדות")
      ){
        const hasImg = el.querySelector("img") || el.querySelector("svg") || el.querySelector("[class*='logo']") || el.querySelector("[class*='icon']");
        if(hasImg) results.push(el);
      }
    });
    return results;
  }

  function fixBrandLayout(){
    const lang = getLang();
    const dir = lang === "en" ? "ltr" : "rtl";
    const dict = lang === "en" ? enFix : heFix;

    document.documentElement.dir = dir;
    document.documentElement.lang = lang === "en" ? "en" : "he";
    if(document.body) document.body.dir = dir;

    replaceText(document.body, dict);

    findBrandBlocks().forEach(function(block){
      block.style.display = "flex";
      block.style.flexDirection = "row";
      block.style.alignItems = "center";
      block.style.justifyContent = "center";
      block.style.gap = "14px";
      block.style.direction = dir;
      block.style.textAlign = dir === "rtl" ? "right" : "left";
      block.style.unicodeBidi = "plaintext";

      const imgs = block.querySelectorAll("img, svg, [class*='logo'], [class*='icon']");
      imgs.forEach(function(img){
        img.style.flexShrink = "0";
        img.style.order = dir === "rtl" ? "2" : "0";
      });

      Array.from(block.children).forEach(function(child){
        if(!(child.matches && child.matches("img, svg, [class*='logo'], [class*='icon']"))){
          child.style.order = dir === "rtl" ? "1" : "2";
          child.style.direction = dir;
          child.style.textAlign = dir === "rtl" ? "right" : "left";
          child.style.unicodeBidi = "plaintext";
        }
      });
    });

    // תיקון ספציפי לטקסט מותג אם נשאר מעורב
    document.querySelectorAll("*").forEach(function(el){
      if(el.children.length === 0){
        const t = (el.textContent || "").trim();
        if(lang !== "en" && (t === "Digital הורדה" || t === "Digital Downloads")){
          el.textContent = "הורדות דיגיטליות";
        }
        if(lang === "en" && (t === "הורדות דיגיטליות" || t === "Digital הורדה")){
          el.textContent = "Digital Downloads";
        }
      }
    });
  }

  window.addEventListener("DOMContentLoaded", function(){
    fixBrandLayout();
    setTimeout(fixBrandLayout, 300);
    setTimeout(fixBrandLayout, 900);
    setTimeout(fixBrandLayout, 1800);
  });

  window.addEventListener("load", function(){
    fixBrandLayout();
  });

  document.addEventListener("click", function(){
    setTimeout(fixBrandLayout, 150);
    setTimeout(fixBrandLayout, 600);
  });

  const obs = new MutationObserver(function(){
    setTimeout(fixBrandLayout, 80);
  });

  window.addEventListener("load", function(){
    if(document.body){
      obs.observe(document.body, {childList:true, subtree:true, characterData:true});
    }
  });

  window.fixBrandLayout = fixBrandLayout;
})();
`;

fs.writeFileSync(fixJsPath, fixJs, 'utf8');
console.log('נוצר:', fixJsPath);

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/header-logo-translation-layout-fix.js')) {
    if (html.toLowerCase().includes('</body>')) {
      html = html.replace(/<\/body>/i, '<script src="/js/header-logo-translation-layout-fix.js"></script>\\n</body>');
    } else {
      html += '\\n<script src="/js/header-logo-translation-layout-fix.js"></script>\\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('עודכן:', filePath);
  }
}

function walk(dir){
  for(const item of fs.readdirSync(dir)){
    const full = path.join(dir,item);
    const stat = fs.statSync(full);
    if(stat.isDirectory()) walk(full);
    else if(item.toLowerCase().endsWith('.html')) patchHtml(full);
  }
}

walk(publicDir);

console.log('');
console.log('סיום תיקון כותרת/לוגו.');
console.log('עכשיו תריץ: Ctrl + C ואז npm start ואז Ctrl + F5');
