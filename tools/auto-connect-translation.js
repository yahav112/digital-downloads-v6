const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');

const replacements = [
  ['דיווח בעל זכויות / חברה', 'rights_holder_report'],
  ['דיווח זכויות יוצרים', 'copyright_report'],
  ['חנות מוצרים', 'shop'],
  ['לוח בקרה', 'dashboard'],
  ['משתמשים', 'users'],
  ['תשלומים', 'payments'],
  ['מוצרים', 'products'],
  ['דוחות כספיים', 'financial_reports'],
  ['דיווחים', 'reports'],
  ['זכויות יוצרים', 'copyright'],
  ['דיווחי חברות', 'company_reports'],
  ['לוגים', 'logs'],
  ['התחברות', 'login'],
  ['הרשמה', 'register'],
  ['יציאה', 'logout'],
  ['רכוש עכשיו', 'buy_now'],
  ['הורד עכשיו', 'download_now'],
  ['הרכישות שלי', 'my_purchases'],
  ['שלח דיווח', 'send_report'],
  ['הפרופיל שלי', 'my_profile'],
  ['שם החברה', 'company_name'],
  ['שם הנציג', 'representative_name'],
  ['תפקיד הנציג', 'representative_role'],
  ['אימייל עסקי', 'business_email'],
  ['אתר החברה', 'company_website'],
  ['דומיין רשמי', 'official_domain'],
  ['שם המוצר / הקובץ המדווח', 'reported_product_name'],
  ['קישור למוצר באתר', 'product_url'],
  ['סוג הזכות', 'right_type'],
  ['מסמכי הוכחת בעלות / ייצוג', 'proof_documents'],
  ['פירוט הבקשה', 'request_details'],
  ['חתימה / שם מלא', 'signature'],
  ['שלח דיווח רשמי', 'submit_report'],
  ['הכל', 'all'],
  ['חדש', 'new'],
  ['ממתין', 'pending'],
  ['שולם', 'paid'],
  ['מאושר', 'approved'],
  ['נדחה', 'rejected'],
  ['בטיפול', 'in_progress'],
  ['מחק + הסר גישה', 'delete_remove_access'],
  ['מחק תשלום', 'delete_payment'],
  ['מחק', 'delete'],
  ['חזרה לדשבורד', 'back_dashboard'],
  ['אין מוצרים זמינים כרגע', 'no_products'],
  ['ממתין לאישור תשלום', 'payment_pending'],
  ['שולם ואושר', 'payment_approved'],
  ['צריך לשלם קודם', 'access_denied'],
  ['ברוכים הבאים', 'welcome'],
  ['אימייל', 'email'],
  ['סיסמה', 'password'],
  ['שם', 'name'],
  ['סטטוס', 'status'],
  ['תאריך', 'date'],
  ['סכום', 'amount'],
  ['משתמש', 'user'],
  ['מוצר', 'product'],
  ['פעולות', 'actions'],
  ['חיפוש', 'search']
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;

  if (!html.includes('/js/language.js') && html.toLowerCase().includes('</body>')) {
    html = html.replace(/<\/body>/i, '<script src="/js/language.js"></script>\n</body>');
  }

  for (const [hebrew, key] of replacements) {
    const re = new RegExp('(<(h1|h2|h3|h4|button|a|span|div|label|p|th|td|option)[^>]*>\\s*)' + escapeRegExp(hebrew) + '(\\s*<\\/\\2>)', 'g');
    html = html.replace(re, (m, start, tag, end) => {
      if (start.includes('data-lang=')) return m;
      return start.replace('>', ' data-lang="' + key + '">') + end;
    });
const pre = new RegExp(
  'placeholder=["\']' + escapeRegExp(hebrew) + '["\']',
  'g'
);
  
  }

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('עודכן:', filePath);
  } else {
    console.log('ללא שינוי:', filePath);
  }
}

function walk(dir) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (item.endsWith('.html')) patchHtml(full);
  }
}

if (!fs.existsSync(publicDir)) {
  console.error('לא נמצאה תיקיית public');
  process.exit(1);
}
walk(publicDir);
console.log('סיום חיבור אוטומטי. הפעל מחדש npm start ורענן Ctrl+F5.');
