
(function(){
  const dict = {
    en: {
      "התחברות": "Login",
      "התחבר": "Login",
      "כניסה": "Login",
      "אימייל": "Email",
      "מייל": "Email",
      "סיסמה": "Password",
      "שם משתמש": "Username",
      "אין לך חשבון?": "Don't have an account?",
      "יש לך חשבון?": "Already have an account?",
      "הרשמה": "Register",
      "צור חשבון": "Create Account",
      "שכחת סיסמה?": "Forgot Password?",
      "ברוכים הבאים": "Welcome",
      "ברוך הבא": "Welcome",
      "חזור לאתר": "Back to Site",
      "שגיאה בחיבור לשרת": "Server connection error",
      "מייל וסיסמה שגויים": "Wrong email or password",
      "המשתמש ממתין לאישור מנהל": "The user is waiting for admin approval",
      "לאחר האישור תוכל להתחבר": "After approval you will be able to login"
    }
  };

  dict.he = {};
  Object.keys(dict.en).forEach(k => dict.he[dict.en[k]] = k);

  function getLang(){
    return localStorage.getItem("interface_language") || localStorage.getItem("site_lang") || "he";
  }

  function trText(txt, lang){
    if(!txt || !dict[lang]) return txt;
    let out = txt;
    Object.keys(dict[lang]).sort((a,b)=>b.length-a.length).forEach(k=>{
      out = out.split(k).join(dict[lang][k]);
    });
    return out;
  }

  function applyLoginLang(lang){
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
    if(document.body) document.body.dir = lang === "he" ? "rtl" : "ltr";

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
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

    nodes.forEach(n=>{
      const v = trText(n.nodeValue, lang);
      if(v !== n.nodeValue) n.nodeValue = v;
    });

    document.querySelectorAll("input,button,a,label,h1,h2,h3,p,span,div").forEach(el=>{
      ["placeholder","value","title","aria-label"].forEach(attr=>{
        if(el.hasAttribute && el.hasAttribute(attr)){
          const oldVal = el.getAttribute(attr);
          const newVal = trText(oldVal, lang);
          if(oldVal !== newVal) el.setAttribute(attr, newVal);
        }
      });
    });
  }

  function addButtons(){
    if(document.getElementById("login-force-lang-switcher")) return;

    const box = document.createElement("div");
    box.id = "login-force-lang-switcher";
    box.style.position = "fixed";
    box.style.right = "18px";
    box.style.bottom = "78px";
    box.style.zIndex = "999999";
    box.style.display = "flex";
    box.style.gap = "8px";
    box.style.direction = "ltr";

    box.innerHTML =
      '<button id="forceHe" style="min-width:92px;height:42px;padding:9px 14px;border:0;border-radius:12px;cursor:pointer;font-weight:bold;background:#e5e7eb;color:#111827">עברית</button>' +
      '<button id="forceEn" style="min-width:92px;height:42px;padding:9px 14px;border:0;border-radius:12px;cursor:pointer;font-weight:bold;background:#e5e7eb;color:#111827">English</button>';

    document.body.appendChild(box);

    document.getElementById("forceHe").onclick = function(){
      localStorage.setItem("interface_language","he");
      localStorage.setItem("site_lang","he");
      applyLoginLang("he");
    };

    document.getElementById("forceEn").onclick = function(){
      localStorage.setItem("interface_language","en");
      localStorage.setItem("site_lang","en");
      applyLoginLang("en");
    };
  }

  window.addEventListener("DOMContentLoaded", function(){
    addButtons();
    applyLoginLang(getLang());

    const obs = new MutationObserver(function(){
      setTimeout(()=>applyLoginLang(getLang()), 50);
    });
    obs.observe(document.body, { childList:true, subtree:true, characterData:true });
  });
})();


// LANG_BUTTON_SHADOW_FIX
(function(){
  function fixLangButtonShadow(){
    var selectors = [
      '#auto-language-switcher',
      '#auto-language-switcher button',
      '#login-force-lang-switcher',
      '#login-force-lang-switcher button',
      '#language-switcher',
      '#language-switcher button'
    ];

    selectors.forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){
        el.style.boxShadow = 'none';
        el.style.filter = 'none';
        el.style.textShadow = 'none';
      });
    });
  }

  window.addEventListener('DOMContentLoaded', fixLangButtonShadow);
  setTimeout(fixLangButtonShadow, 100);
  setTimeout(fixLangButtonShadow, 500);
  setTimeout(fixLangButtonShadow, 1200);
})();


</div>

<div id="final-terms-footer" style="
position: fixed;
bottom: 12px;
left: 50%;
transform: translateX(-50%);
z-index: 9999;
text-align: center;
">
  <a href="/terms.html" style="
    color:#22d3ee;
    text-decoration:none;
    font-weight:bold;
    font-size:15px;
  ">
    תקנון
  </a>

  <div style="
    margin-top:4px;
    color:#94a3b8;
    font-size:12px;
  ">
    © כל הזכויות שמורות להורדות דיגיטליות
  </div>
</div>
