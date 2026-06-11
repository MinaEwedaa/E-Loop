# 🚀 دليل الإعداد السريع - E-Loop

## المتطلبات الأساسية:
- Node.js 14+ 
- npm أو yarn
- SQLite3

---

## 🔧 خطوات التثبيت والتشغيل:

### 1️⃣ الخطوة الأولى: إعداد ملف البيئة
```bash
# انسخ ملف الإعدادات النموذجي
cp .env.example .env
```

### 2️⃣ الخطوة الثانية: تحرير ملف .env
```bash
# افتح الملف بمحررك المفضل
nano .env
# أو على Windows:
code .env
```

**أهم التعديلات:**
```env
# ضع API Key الحقيقي من OpenRouter
OPENROUTER_API_KEY=sk_your_actual_key_here

# أترك الباقي كما هو إذا كنت تختبر محلياً
PORT=3000
NODE_ENV=development
```

### 3️⃣ الخطوة الثالثة: تثبيت المكتبات
```bash
npm install
```

### 4️⃣ الخطوة الرابعة: تهيئة قاعدة البيانات
```bash
# شغّل سكريبت التهيئة الأساسي
node database/init_db.js

# ثم أضف البيانات الموسعة
node database/expand_db.js
```

### 5️⃣ الخطوة الخامسة: تشغيل الخادم

**للتطوير (مع Hot Reload):**
```bash
npm run dev
```

**للإنتاج:**
```bash
npm start
```

الخادم سيعمل على: `http://localhost:3000`

---

## ✅ التحقق من النجاح:

افتح المتصفح واختبر هذه المروابط:

- `http://localhost:3000` - الصفحة الرئيسية
- `http://localhost:3000/api/price?model=iPhone+13` - اختبار API

---

## 🐛 استكشاف الأخطاء:

### الخطأ: "OPENROUTER_API_KEY is not defined"
```
الحل: تأكد من وجود قيمة في ملف .env
```

### الخطأ: "Database connection error"
```
الحل: شغّل database/init_db.js أولاً
```

### الخطأ: "Port 3000 is already in use"
```
الحل: غيّر PORT في .env أو أغلق التطبيق الآخر:
على Linux/Mac: lsof -i :3000
على Windows: netstat -ano | findstr :3000
```

---

## 📝 ملفات مهمة:

- `server.js` - خادم Express الرئيسي
- `website/index.html` - الصفحة الرئيسية
- `js/script.js` - منطق الواجهة الأمامية
- `database/` - ملفات قاعدة البيانات

---

## 🔒 نصائح أمنية:

⚠️ **لا تنسى:**
- لا تضع `.env` في Git (تحقق من `.gitignore`)
- غيّر كل القيم الافتراضية قبل الإنتاج
- استخدم HTTPS في الإنتاج
- حدث كل المكتبات: `npm update`

---

## 📚 مراجع إضافية:

- [Express.js Docs](https://expressjs.com/)
- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [SQLite3 Node Docs](https://github.com/mapbox/node-sqlite3)

---

✨ **إذا واجهت أي مشاكل، راجع ملف `ISSUES_AND_FIXES.md`**
