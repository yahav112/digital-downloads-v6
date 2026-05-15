const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found. Run from C:\\digital-downloads");
  process.exit(1);
}

const termsHtml = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>תקנון ותנאי שימוש</title>
<style>
body{margin:0;padding:0;background:#0f172a;color:#f1f5f9;font-family:Arial,sans-serif;line-height:1.8}
.container{max-width:1100px;margin:40px auto;padding:30px;background:#111827;border-radius:18px;box-shadow:0 0 25px rgba(0,0,0,.35)}
h1{text-align:center;color:#38bdf8;margin-bottom:40px;font-size:38px}
h2{color:#22d3ee;margin-top:40px;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:10px}
.note{background:rgba(56,189,248,.1);border:1px solid rgba(56,189,248,.3);padding:15px;border-radius:12px;margin-top:20px}
.warning{background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.3);padding:15px;border-radius:12px;margin-top:20px}
.back{display:inline-block;margin-bottom:20px;color:#38bdf8;text-decoration:none;font-weight:700}
footer{text-align:center;margin-top:50px;color:#94a3b8;font-size:14px}
</style>
</head>
<body>
<div class="container">
<a class="back" href="/">← חזרה לאתר</a>
<h1>תקנון ותנאי שימוש</h1>

<h2>1. כללי</h2>
<p>השימוש באתר מהווה הסכמה מלאה לתנאי התקנון וכללי השימוש באתר.</p>

<h2>2. אחריות המשתמש ובדיקת תאימות</h2>
<p>באחריות המשתמש לבדוק מראש כי המחשב, מערכת ההפעלה והחומרה שברשותו תומכים במוצר או בתוכנה לפני ביצוע הרכישה.</p>
<div class="note">ביצוע רכישה מהווה אישור מצד המשתמש כי בדק את תאימות המוצר למערכת שברשותו.</div>

<h2>3. מדיניות החזרים כספיים</h2>
<p>עקב אופיים הדיגיטלי של המוצרים הנמכרים באתר, לאחר השלמת הרכישה והורדת הקובץ לא יתאפשר החזר כספי.</p>
<p>החזר כספי יינתן רק אם הקובץ פגום, אינו תקין, אינו ניתן לפתיחה או לשימוש, או במקרה של חיוב כפול/תקלה טכנית מוכחת.</p>
<div class="warning">לא יינתן החזר כספי כאשר המשתמש אינו יודע כיצד להתקין, להפעיל או להשתמש במוצר.</div>

<h2>4. דיווחי זכויות יוצרים וחברות</h2>
<p>מערכת הדיווחים באתר מיועדת לבעלי זכויות רשמיים, חברות, ארגונים או נציגים מורשים בלבד.</p>
<p>הנהלת האתר רשאית לדרוש מסמכי בעלות, הוכחת זכויות, כתובת אימייל עסקית ואישור רשמי מטעם החברה.</p>

<h2>5. טיפול בדיווחים והסרת תכנים</h2>
<div class="note">הזכות לדרוש הסרה רשמית של תכנים שמורה לחברות, ארגונים, בעלי זכויות או נציגים מורשים בלבד.</div>
<p>דיווחים רשמיים מחברות או בעלי זכויות עשויים להוביל להסרה מיידית של התוכן המדווח.</p>
<p>משתמשים רגילים אינם בעלי סמכות לדרוש הסרה אוטומטית. דיווח ממשתמש רגיל יועבר לבדיקה ידנית בלבד.</p>

<h2>6. דיווחים כוזבים והטעיית המערכת</h2>
<div class="warning">משתמש אשר יגיש דיווח כוזב, מטעה או ניסיון להטעות את מערכת האתר או את מנהלי האתר — עלול להיחסם באופן מיידי ולצמיתות.</div>

<h2>7. התנהגות משתמשים</h2>
<p>שימוש בשפה פוגענית, קללות, איומים או התנהגות בלתי מכובדת כלפי מנהלי האתר או בעלי האתר אינו מותר.</p>
<ul>
<li>בפעם הראשונה – החשבון עשוי להיות מושעה זמנית.</li>
<li>במקרה של הפרה חוזרת – החשבון עשוי להיחסם לצמיתות ללא התרעה מוקדמת.</li>
</ul>

<h2>8. שימוש אסור באתר</h2>
<ul>
<li>ניסיון לפרוץ או לשבש את האתר</li>
<li>התחזות לחברה או לארגון</li>
<li>הפצת מידע כוזב</li>
<li>העלאת קבצים זדוניים</li>
</ul>

<h2>9. אחריות האתר</h2>
<p>המוצרים והשירותים באתר מסופקים כפי שהם (AS IS). האתר אינו מתחייב כי כל מוצר יתאים לכל מחשב, מערכת או חומרה.</p>

<h2>10. סמכות הנהלת האתר</h2>
<p>הנהלת האתר שומרת לעצמה את הזכות להסיר תכנים, לחסום משתמשים, לדחות דיווחים ולבצע בדיקות ואימותים לפי הצורך.</p>

<footer>© כל הזכויות שמורות – אתר הורדות דיגיטליות</footer>
</div>
</body>
</html>
`;
fs.writeFileSync(path.join(publicDir, "terms.html"), termsHtml, "utf8");
console.log("Created public/terms.html");

function addTermsLink(html) {
  if (html.includes('/terms.html')) return html;

  const link = `
<a href="/terms.html" class="terms-link" style="display:inline-block;margin:10px;color:#38bdf8;font-weight:700;text-decoration:none;">תקנון</a>
`;

  if (html.toLowerCase().includes("</body>")) {
    return html.replace(/<\/body>/i, link + "\n</body>");
  }
  return html + link;
}

function patchHtml(filePath) {
  const name = path.basename(filePath).toLowerCase();
  let html = fs.readFileSync(filePath, "utf8");
  const original = html;

  const shouldPatch =
    name.includes("login") ||
    name.includes("index") ||
    html.includes("Digital Downloads Platform") ||
    html.includes("כניסה לחשבון");

  if (!shouldPatch) return;

  html = addTermsLink(html);

  if (html !== original) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log("Added terms link:", filePath);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.toLowerCase().endsWith(".html") && item.toLowerCase() !== "terms.html") patchHtml(full);
  });
}

walk(publicDir);

console.log("DONE - Terms page installed");
console.log("Open: http://localhost:3000/terms.html");
console.log("Restart: Ctrl + C, npm start, then Ctrl + F5");
