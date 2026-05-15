
const translations = {
  he: {
    "Product Store": "חנות מוצרים",
    "Store": "חנות",
    "Dashboard": "לוח בקרה",
    "Users": "משתמשים",
    "Payments": "תשלומים",
    "Products": "מוצרים",
    "Reports": "דיווחים",
    "Login": "התחברות",
    "Register": "הרשמה",
    "Logout": "יציאה",
    "Buy Now": "רכוש עכשיו",
    "Download": "הורדה",
    "Pay": "תשלום",
    "Price": "מחיר",
    "Need payment first": "צריך לשלם קודם",
    "My Purchases": "הרכישות שלי",
    "Send Report": "שלח דיווח",
    "Rights Holder Report": "דיווח בעל זכויות / חברה"
  },

  en: {
    "חנות מוצרים": "Product Store",
    "חנות": "Store",
    "לוח בקרה": "Dashboard",
    "משתמשים": "Users",
    "תשלומים": "Payments",
    "מוצרים": "Products",
    "דיווחים": "Reports",
    "התחברות": "Login",
    "הרשמה": "Register",
    "יציאה": "Logout",
    "רכוש עכשיו": "Buy Now",
    "הורדה": "Download",
    "תשלום": "Pay",
    "מחיר": "Price",
    "צריך לשלם קודם": "Need payment first",
    "הרכישות שלי": "My Purchases",
    "שלח דיווח": "Send Report",
    "דיווח בעל זכויות / חברה": "Rights Holder Report"
  }
};

let currentLang = localStorage.getItem("site_lang") || "he";

function translatePage(lang) {
  currentLang = lang;
  localStorage.setItem("site_lang", lang);

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr";

  const all = document.querySelectorAll("*");

  all.forEach(el => {

    if (el.children.length === 0) {
      let txt = el.innerText.trim();

      if (translations[lang][txt]) {
        el.innerText = translations[lang][txt];
      }

      if (txt.includes("מחיר")) {
        el.innerText = txt.replace("מחיר", "Price");
      }

      if (txt.includes("Price")) {
        el.innerText = txt.replace("Price", "מחיר");
      }
    }

    if (el.placeholder) {
      const p = el.placeholder.trim();

      if (translations[lang][p]) {
        el.placeholder = translations[lang][p];
      }
    }
  });
}

function createLanguageButtons() {

  if (document.getElementById("lang-switcher")) return;

  const box = document.createElement("div");

  box.id = "lang-switcher";

  box.style.position = "fixed";
  box.style.bottom = "20px";
  box.style.right = "20px";
  box.style.zIndex = "999999";
  box.style.display = "flex";
  box.style.gap = "8px";

  box.innerHTML = `
    <button id="heBtn" style="
      padding:10px 14px;
      border-radius:12px;
      border:none;
      cursor:pointer;
      font-weight:bold;
    ">עברית</button>

    <button id="enBtn" style="
      padding:10px 14px;
      border-radius:12px;
      border:none;
      cursor:pointer;
      font-weight:bold;
    ">English</button>
  `;

  document.body.appendChild(box);

  document.getElementById("heBtn").onclick = () => translatePage("he");
  document.getElementById("enBtn").onclick = () => translatePage("en");
}

window.addEventListener("DOMContentLoaded", () => {
  createLanguageButtons();
  translatePage(currentLang);
});
