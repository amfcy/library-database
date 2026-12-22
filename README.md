# Library Database — IS303 Database Design

مشروع قاعدة بيانات لمكتبة صغيرة: مؤلفين وكتب وأعضاء واستعارات.

- **العرض التفاعلي:** `index.html`
- **صفحة التجربة (عربي / English):** `trial/index.html`
- **ملفات SQL Server:** فولدر `sql/`
  1. `01_create_tables.sql` — إنشاء Library_DB والـ 4 جداول بكل الـ constraints
  2. `02_insert_data.sql` — إدخال الداتا
  3. `03_queries.sql` — كل الـ queries و update و delete وأوامر الـ constraints
- **رسمة الـ ERD:** `sql/ERD_Library.png`

## الجداول
| الجدول | الأعمدة |
|---|---|
| Author | Author_ID (PK), Author_Name, Country |
| Book | Book_ID (PK), Title, Price, Author_ID (FK) |
| Member | Member_ID (PK), Member_Name, Phone |
| Borrow | Borrow_ID (PK), Borrow_Date, Return_Date, Book_ID (FK), Member_ID (FK) |

## الفريق
- أحمد محمود فتحي — 241050858
- محمد صلاح عبدالرازق محمد — 231050553
- عبدالرحمن عمرو أبو زيد — 241050755
- عمر محمود نادي — 242050014

تحت إشراف البشمهندسة Asmaa Alaraby · جامعة النهضة
