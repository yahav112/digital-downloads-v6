
(function(){
  // ADMIN_ONLY_PRODUCT_LOGO_GUARD
  const isAdminPage = location.pathname.includes("/admin");
  if (!isAdminPage) return;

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
      box.innerHTML = `
        <label class="product-logo-upload-label">
          לוגו / תמונת מוצר
          <input type="file" accept="image/*" class="product-logo-input">
        </label>
        <div class="product-logo-preview-wrap" style="display:none">
          <img class="product-logo-preview" alt="Product logo preview">
        </div>
      `;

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
    panel.innerHTML = `
      <button type="button" id="product-logo-manager-toggle">🖼️ לוגו מוצר</button>
      <div id="product-logo-manager-box" style="display:none">
        <div class="plm-title">הוספת לוגו למוצר קיים</div>
        <input id="plm-product-name" placeholder="שם המוצר בדיוק כמו באתר">
        <input id="plm-file" type="file" accept="image/*">
        <button type="button" id="plm-save">שמור לוגו</button>
      </div>
    `;

    const sidebar =
      document.querySelector(".sidebar") ||
      document.querySelector("aside") ||
      document.querySelector("nav") ||
      document.querySelector("[class*='sidebar']");

    if (sidebar) {
      sidebar.appendChild(panel);
      panel.classList.add("inside-admin-sidebar");
    } else {
      
const sidebar =
  document.querySelector(".sidebar") ||
  document.querySelector("aside") ||
  document.querySelector("nav") ||
  document.querySelector("[class*='sidebar']");

if (sidebar) {
  const logsItem =
    Array.from(sidebar.querySelectorAll("*")).find(el =>
      (el.innerText || "").includes("Logs")
    );

  if (logsItem && logsItem.parentElement) {
    logsItem.parentElement.insertBefore(panel, logsItem.nextSibling);
  } else {
    sidebar.appendChild(panel);
  }
} else {
  document.body.appendChild(panel);
}

      panel.classList.add("inside-admin-fallback");
    }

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
