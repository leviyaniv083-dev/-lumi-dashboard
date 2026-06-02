# 📈 לוח בקרה חי — בנק לאומי (LUMI)

גרף מסחר אינטראקטיבי עם עדכון חי כל 60 שניות.

## 🚀 פרסום ב-5 דקות (ללא ידע טכני)

### שלב 1 — GitHub (אחסון הקוד)
1. היכנס ל-[github.com](https://github.com) → צור חשבון חינמי
2. לחץ **New repository** → שם: `lumi-dashboard` → **Create**
3. לחץ **uploading an existing file**
4. גרור את **כל הקבצים** מהתיקייה הזו → **Commit changes**

### שלב 2 — Render (הפעלה באינטרנט)
1. היכנס ל-[render.com](https://render.com) → **Get Started for Free**
2. לחץ **New +** → **Web Service**
3. חבר את חשבון GitHub → בחר את `lumi-dashboard`
4. הגדרות (כבר מוגדרות אוטומטית מ-render.yaml):
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. לחץ **Create Web Service**

✅ תוך 2-3 דקות תקבל קישור כמו: `https://lumi-dashboard.onrender.com`

---

## 🔧 שינוי מניה
בקובץ `render.yaml` שנה את `LUMI.TA` לכל מניה אחרת:
- `LUMI.TA` — בנק לאומי
- `POLI.TA` — בנק פועלים
- `TEVA` — טבע (NYSE)

## 📊 תכונות
- עדכון אוטומטי כל 60 שניות בשעות מסחר
- גרף שער + תמורה מצטברת
- ניתוח פעילות חשבונות עם P&L
- גרירת קובץ Excel לניתוח עסקאות
