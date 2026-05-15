תיקון מוכן: מחיקת תשלומים + טופס דיווח חברה/בעל זכויות

להעתיק את הקבצים מה-ZIP לתוך הפרויקט שלך C:\digital-downloads לפי התיקיות.

קבצים שעודכנו:
- server.js
- routes/admin.js
- public/admin.html

קבצים חדשים:
- routes/rightsReports.js
- public/rights-holder-report.html
- data/rights-reports.json
- public/uploads/rights/.keep

מה נוסף:
1. בניהול תשלומים:
   - כפתור "מחק"
   - כפתור "מחק + הסר גישה"
   - עדכון סטטוס ל"שולם" מוסיף productId ל-purchases של המשתמש
   - עדכון סטטוס ל"לא שולם" מסיר productId מ-purchases

2. טופס חברה / בעל זכויות:
   - כתובת ציבורית:
     http://localhost:3000/rights-holder-report
   - שמירה אל:
     data/rights-reports.json
   - העלאת מסמכי הוכחה אל:
     public/uploads/rights

3. בפאנל מנהל:
   - עמוד חדש: "דיווחי חברות"
   - אפשר לסמן: חדש / בטיפול / טופל / נדחה
   - אפשר למחוק דיווח

אחרי ההעתקה:
Ctrl + C
npm start
Ctrl + F5 בדפדפן

חשוב:
לפני החלפה, לשמור גיבוי של הפרויקט.
