# SQL Server جاهز

السيرفر شغال، وقاعدة **Library_DB** اتعملت والداتا اتدخلت لوحدها.

## تشغيل الأوامر
1. افتح ملف `sql/03_queries.sql`.
2. علّم على أي query ودوس **Ctrl + Shift + E**.
3. أول مرة هيسألك تختار اتصال: اختار **Library_DB**.
4. النتيجة بتظهر في جدول جنب الكود.

## بيانات الاتصال
| | |
|---|---|
| Server | localhost,1433 |
| User | sa |
| Password | Library@2026 |
| Database | Library_DB |

## من الـ Terminal
```bash
sqlcmd -S localhost -U sa -P 'Library@2026' -C -d Library_DB -Q "select * from Book"
```

## ترجيع الداتا الأصلية
```bash
bash .devcontainer/setup.sh
```
