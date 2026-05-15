# ══════════════════════════════════════════════════════
#  תיקון הורדות מאובטחות — הוראות התקנה
# ══════════════════════════════════════════════════════

## מבנה קבצים שמקבלים
```
routes/downloads.js          ← ה-router המלא
public/shop.html             ← דף החנות עם כפתורי הורדה מאובטחים
data/payments.json           ← מאגר תשלומים (מאופס / ריק)
private-downloads/README.txt ← שים כאן קבצי הורדה אמיתיים
```

---

## שלב 1 — העתקת הקבצים

| קובץ מהZIP         | לאן שמים בפרויקט שלך        |
|--------------------|------------------------------|
| routes/downloads.js | routes/downloads.js           |
| public/shop.html   | public/shop.html              |
| data/payments.json | data/payments.json (אם לא קיים) |
| private-downloads/ | private-downloads/ (שורש הפרויקט, **לא בתוך public**) |

---

## שלב 2 — רישום ה-router ב-server.js / app.js

פתח את server.js (או app.js) והוסף את השורות הבאות.
**אל תגע ב-auth.js ובנתיבי לוגין.**

```js
// ══ הוסף בתחילת הקובץ (עם שאר ה-require) ══
const downloadsRouter = require('./routes/downloads');

// ══ הוסף אחרי הגדרת session ו-auth middleware ══
// חוסם גישה ישירה לקבצים (חייב לפני express.static!)
app.use(downloadsRouter);

// ══ ודא שה-express.static שלך מצביע רק על public/ ══
// app.use(express.static(path.join(__dirname, 'public')));
// ← זה בסדר — private-downloads לא שם, לכן לא נחשף
```

> ⚠️ חשוב: הרישום של `app.use(downloadsRouter)` חייב להיות
> **לפני** `app.use(express.static(...))` כדי שהחסימות יעבדו.

---

## שלב 3 — הגדרת משתנה סביבה

```bash
# ב-.env שלך (או בהגדרות ה-hosting)
PAYMENT_WEBHOOK_SECRET=הכנס-סוד-חזק-כאן
```

---

## שלב 4 — הוספת מוצרים חדשים

ב-`routes/downloads.js` מצא את האובייקט:

```js
const PRODUCT_FILES = {
  'product_001': 'product_001.zip',
  'product_002': 'product_002.zip',
  'product_003': 'product_003.pdf',
};
```

הוסף שורה לכל מוצר:
```js
'my_product_id': 'the-actual-filename.zip',
```

ושים את הקובץ הפיזי בתיקייה `private-downloads/`.

---

## שלב 5 — הוספת כפתורי הורדה ב-shop.html

העתק את הבלוק הזה לכל מוצר חדש (שנה רק `data-product-id`):

```html
<button
  class="btn-download"
  data-product-id="my_product_id"
  onclick="handleDownload(this)">
  ⬇ הורדה
</button>
<span class="status-msg" id="status-my_product_id"></span>
```

---

## שלב 6 — אישור תשלום (webhook)

כשמערכת התשלום שלך (Stripe / PayPal / iCount / וכד') מאשרת תשלום,
שלח POST לנתיב:

```
POST /api/payment/confirm
Headers: x-webhook-secret: YOUR_SECRET
Body (JSON):
{
  "userId": "user_id_from_your_db",
  "productId": "product_001",
  "paymentReference": "stripe_pi_xxxx"
}
```

השרת יעדכן אוטומטית:
- `data/users.json` → `purchases: ["product_001"]`
- `data/payments.json` → רשומה עם `status: "paid"`

---

## בדיקת תקינות — צ'קליסט

- [ ] `private-downloads/` נמצא **מחוץ** ל-`public/`
- [ ] `app.use(downloadsRouter)` נרשם **לפני** `express.static`
- [ ] `/downloads/anything` מחזיר 403 ✓
- [ ] `/private-downloads/anything` מחזיר 403 ✓
- [ ] `/secure-download/product_001` ללא התחברות → 401 ✓
- [ ] `/secure-download/product_001` ללא תשלום → 403 "אין גישה. צריך לשלם קודם." ✓
- [ ] אחרי תשלום → קובץ יורד ✓
- [ ] shop.html — אין שום `href="/downloads/..."` בקוד ✓

---

## מבנה users.json לאחר רכישה

```json
{
  "id": "user_123",
  "email": "user@example.com",
  "blocked": false,
  "purchases": ["product_001", "product_003"]
}
```

## מבנה payments.json

```json
[
  {
    "userId": "user_123",
    "productId": "product_001",
    "paymentReference": "PAY-ABC123",
    "status": "paid",
    "createdAt": "2025-01-01T12:00:00.000Z"
  }
]
```
