const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");
const cssDir = path.join(publicDir, "css");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run this from C:\\digital-downloads");
  process.exit(1);
}

if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });
if (!fs.existsSync(cssDir)) fs.mkdirSync(cssDir, { recursive: true });

const jsPath = path.join(jsDir, "product-logo-upload-safe.js");
const cssPath = path.join(cssDir, "product-logo-upload-safe.css");

const js = `
(function(){
  const STORAGE_KEY = "product_logos_v1";

  function loadMap(){
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
    catch(e){ return {}; }
  }

  function saveMap(map){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  }

  function norm(text){
    return (text || "").trim().toLowerCase();
  }

  function findProductNameFromForm(form){
    const selectors = [
      'input[name="name"]',
      'input[name="title"]',
      'input[name="productName"]',
      'input[id*="name"]',
      'input[id*="title"]',
      'input[placeholder*="שם"]',
      'input[placeholder*="מוצר"]',
      'input[placeholder*="Product"]',
      'input[placeholder*="Name"]'
    ];

    for (const s of selectors) {
      const el = form.querySelector(s);
      if (el && el.value && el.value.trim()) return el.value.trim();
    }
    return "";
  }

  function addLogoInputToForms(){
    document.querySelectorAll("form").forEach(function(form){
      const text = (form.textContent || "").toLowerCase();
      const html = (form.innerHTML || "").toLowerCase();

      const looksLikeProductForm =
        text.includes("מוצר") ||
        text.includes("product") ||
        html.includes("product") ||
        html.includes("download");

      if (!looksLikeProductForm) return;
      if (form.querySelector(".product-logo-upload-box")) return;

      const box = document.createElement("div");
      box.className = "product-logo-upload-box";
      box.innerHTML = \`
        <label class="product-logo-upload-label">
          לוגו / תמונת מוצר
          <input type="file" accept="image/*" class="product-logo-input">
        </label>
        <div class="product-logo-preview-wrap" style="display:none">
          <img class="product-logo-preview" alt="Product logo preview">
        </div>
      \`;

      const submit = form.querySelector('button[type="submit"], input[type="submit"]');
      if (submit && submit.parentElement) {
        submit.parentElement.insertBefore(box, submit);
      } else {
        form.appendChild(box);
      }

      const input = box.querySelector(".product-logo-input");
      const previewWrap = box.querySelector(".product-logo-preview-wrap");
      const preview = box.querySelector(".product-logo-preview");

      input.addEventListener("change", function(){
        const file = input.files && input.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(){
          preview.src = reader.result;
          previewWrap.style.display = "block";
        };
        reader.readAsDataURL(file);
      });

      form.addEventListener("submit", function(){
        const file = input.files && input.files[0];
        const productName = findProductNameFromForm(form);
        if (!file || !productName) return;

        const reader = new FileReader();
        reader.onload = function(){
          const map = loadMap();
          map[norm(productName)] = reader.result;
          saveMap(map);
        };
        reader.readAsDataURL(file);
      }, true);
    });
  }

  function textOf(el){
    return (el.innerText || el.textContent || "").trim();
  }

  function addLogosToProductCards(){
    const map = loadMap();
    const keys = Object.keys(map);
    if (!keys.length) return;

    const candidates = Array.from(document.querySelectorAll(".card, .product, .product-card, [class*='card'], [class*='product']"));

    candidates.forEach(function(card){
      if (card.querySelector(".product-logo-added")) return;

      const cardText = norm(textOf(card));
      const key = keys.find(k => k && cardText.includes(k));
      if (!key) return;

      const img = document.createElement("img");
      img.className = "product-logo-added";
      img.src = map[key];
      img.alt = "Product logo";

      card.insertBefore(img, card.firstChild);
    });
  }

  function addManagePanel(){
    if (document.getElementById("product-logo-manager")) return;

    const panel = document.createElement("div");
    panel.id = "product-logo-manager";
    panel.innerHTML = \`
      <button type="button" id="product-logo-manager-toggle">🖼️ לוגו מוצר</button>
      <div id="product-logo-manager-box" style="display:none">
        <div class="plm-title">הוספת לוגו למוצר קיים</div>
        <input id="plm-product-name" placeholder="שם המוצר בדיוק כמו באתר">
        <input id="plm-file" type="file" accept="image/*">
        <button type="button" id="plm-save">שמור לוגו</button>
      </div>
    \`;

    document.body.appendChild(panel);

    const toggle = panel.querySelector("#product-logo-manager-toggle");
    const box = panel.querySelector("#product-logo-manager-box");
    const save = panel.querySelector("#plm-save");

    toggle.onclick = function(){
      box.style.display = box.style.display === "none" ? "block" : "none";
    };

    save.onclick = function(){
      const name = panel.querySelector("#plm-product-name").value.trim();
      const file = panel.querySelector("#plm-file").files[0];

      if (!name || !file) {
        alert("צריך שם מוצר ותמונה");
        return;
      }

      const reader = new FileReader();
      reader.onload = function(){
        const map = loadMap();
        map[norm(name)] = reader.result;
        saveMap(map);
        alert("הלוגו נשמר. רענן עם Ctrl+F5");
        addLogosToProductCards();
      };
      reader.readAsDataURL(file);
    };
  }

  function run(){
    addLogoInputToForms();
    addLogosToProductCards();
    addManagePanel();
  }

  window.addEventListener("DOMContentLoaded", run);
  window.addEventListener("load", run);
  setTimeout(run, 500);
  setTimeout(run, 1500);
})();
`;

const css = `
.product-logo-upload-box{
  margin:16px 0 !important;
  padding:14px !important;
  border:1px dashed rgba(255,255,255,.25) !important;
  border-radius:14px !important;
  background:rgba(255,255,255,.05) !important;
}

.product-logo-upload-label{
  display:block !important;
  font-weight:800 !important;
  margin-bottom:10px !important;
}

.product-logo-input{
  display:block !important;
  margin-top:8px !important;
}

.product-logo-preview{
  width:90px !important;
  height:90px !important;
  object-fit:contain !important;
  border-radius:12px !important;
  background:rgba(255,255,255,.08) !important;
  padding:8px !important;
}

.product-logo-added{
  width:72px !important;
  height:72px !important;
  object-fit:contain !important;
  display:block !important;
  margin:0 auto 12px auto !important;
  border-radius:14px !important;
  background:rgba(255,255,255,.07) !important;
  padding:8px !important;
}

#product-logo-manager{
  position:fixed !important;
  left:20px !important;
  bottom:80px !important;
  z-index:999998 !important;
  direction:rtl !important;
  font-family:Arial, sans-serif !important;
}

#product-logo-manager-toggle{
  border:0 !important;
  border-radius:999px !important;
  padding:10px 16px !important;
  background:#06b6d4 !important;
  color:#07313a !important;
  font-weight:800 !important;
  cursor:pointer !important;
}

#product-logo-manager-box{
  width:260px !important;
  margin-top:8px !important;
  padding:14px !important;
  border-radius:16px !important;
  background:rgba(15,20,35,.96) !important;
  border:1px solid rgba(255,255,255,.15) !important;
  color:white !important;
}

#product-logo-manager-box input{
  width:100% !important;
  box-sizing:border-box !important;
  margin:8px 0 !important;
  padding:9px !important;
  border-radius:10px !important;
}

#product-logo-manager-box button{
  width:100% !important;
  padding:10px !important;
  border:0 !important;
  border-radius:10px !important;
  background:#06b6d4 !important;
  color:#07313a !important;
  font-weight:800 !important;
}
`;

fs.writeFileSync(jsPath, js, "utf8");
fs.writeFileSync(cssPath, css, "utf8");

function patchHtml(filePath){
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  if (!html.includes("/css/product-logo-upload-safe.css")) {
    if (html.toLowerCase().includes("</head>")) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/product-logo-upload-safe.css">\\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/css/product-logo-upload-safe.css">\\n' + html;
    }
  }

  if (!html.includes("/js/product-logo-upload-safe.js")) {
    if (html.toLowerCase().includes("</body>")) {
      html = html.replace(/<\/body>/i, '<script src="/js/product-logo-upload-safe.js"></script>\\n</body>');
    } else {
      html += '\\n<script src="/js/product-logo-upload-safe.js"></script>\\n';
    }
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Updated:", filePath);
  }
}

function walk(dir){
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html")) patchHtml(full);
  });
}

walk(publicDir);

console.log("DONE - product logo upload UI installed");
console.log("Now restart: Ctrl + C, npm start, then Ctrl + F5");
