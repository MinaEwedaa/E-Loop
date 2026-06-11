# E-Loop Database Schema & ERD Documentation
### Graduation Project Technical Documentation | توثيق قاعدة البيانات لمشروع التخرج

This document contains a comprehensive breakdown of the E-Loop database schema, including the Entity Relationship Diagram (ERD), a detailed Data Dictionary (in English and Arabic), and table constraints.

يحتوي هذا المستند على توثيق شامل لقاعدة بيانات مشروع E-Loop، بما في ذلك مخطط العلاقات (ERD)، وقاموس البيانات التفصيلي (باللغتين العربية والإنجليزية).

---

## 1. Entity Relationship Diagram (ERD) | مخطط العلاقات

Below is the visual database schema using **Mermaid.js**. You can render this directly in modern markdown viewers or paste the code into [Mermaid Live Editor](https://mermaid.live) to export it as a high-resolution PNG, SVG, or PDF for your thesis.

فيما يلي مخطط العلاقات (ERD) باستخدام Mermaid.js. يمكنك نسخه ولصقه في [Mermaid Live Editor](https://mermaid.live) لتصديره كصورة عالية الدقة لتقرير التخرج الخاص بك.

```mermaid
erDiagram
    users {
        int id PK
        string name
        string email UK
        string phone
        string password_hash
        text address
        string city
        string country
        enum user_type
        timestamp created_at
        timestamp updated_at
    }

    device_categories {
        int id PK
        string name
        text description
        string icon
        timestamp created_at
    }

    device_brands {
        int id PK
        string name
        string logo_url
        string country
        string website
        timestamp created_at
    }

    device_models {
        int id PK
        int category_id FK
        int brand_id FK
        string model_name
        int release_year
        decimal screen_size
        json storage_options
        json color_options
        decimal weight
        json dimensions
        decimal base_value
        int eco_score
        int recyclability_score
        json materials
        json image_urls
        json specifications
        timestamp created_at
        timestamp updated_at
    }

    user_devices {
        int id PK
        int user_id FK
        int device_model_id FK
        string serial_number
        int condition_rating
        text condition_notes
        decimal estimated_value
        json images
        text description
        enum status
        date purchase_date
        timestamp created_at
        timestamp updated_at
    }

    market_prices {
        int id PK
        int device_model_id FK
        int condition_rating
        decimal market_value
        string currency
        string source
        date date_effective
        date expires_at
        timestamp created_at
    }

    recycling_centers {
        int id PK
        string name
        text address
        string city
        decimal latitude
        decimal longitude
        string phone
        string email
        json operating_hours
        json services_offered
        decimal rating
        boolean is_active
        timestamp created_at
    }

    recycling_records {
        int id PK
        int user_device_id FK
        int recycling_center_id FK
        string tracking_id UK
        text pickup_address
        datetime pickup_scheduled_time
        datetime pickup_completed_time
        datetime facility_arrival_time
        datetime processing_start_time
        datetime quality_check_time
        datetime completion_time
        enum current_status
        decimal current_location_lat
        decimal current_location_lng
        int driver_id
        text notes
        decimal final_value
        json materials_recovered
        decimal co2_saved
        decimal trees_equivalent
        string certificate_url
        timestamp created_at
        timestamp updated_at
    }

    recycling_events {
        int id PK
        int recycling_record_id FK
        enum event_type
        json event_data
        timestamp timestamp
        int created_by FK
    }

    user_wallet {
        int id PK
        int user_id FK
        int points_balance
        decimal cash_balance
        string currency
        int level
        int total_earned
        int total_spent
        timestamp created_at
        timestamp updated_at
    }

    transactions {
        int id PK
        int user_id FK
        enum transaction_type
        decimal amount
        int points
        text description
        string reference_id
        enum reference_type
        enum status
        timestamp created_at
        timestamp completed_at
    }

    rewards {
        int id PK
        string title
        text description
        int points_cost
        decimal cash_value
        enum category
        string partner_name
        string partner_logo_url
        string redemption_url
        text terms
        boolean is_active
        int stock_quantity
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    user_redemptions {
        int id PK
        int user_id FK
        int reward_id FK
        int points_used
        string redemption_code UK
        enum status
        timestamp created_at
        timestamp completed_at
    }

    ai_training_data {
        int id PK
        int device_model_id FK
        string image_url
        longblob image_data
        json features
        decimal confidence_score
        boolean is_verified
        enum training_set
        timestamp created_at
    }

    ai_predictions {
        int id PK
        int user_id FK
        longblob image_data
        json predictions
        string top_prediction
        decimal confidence_score
        int processing_time_ms
        string model_version
        timestamp created_at
    }

    system_settings {
        int id PK
        string setting_key UK
        text setting_value
        text description
        enum data_type
        boolean is_public
        timestamp created_at
        timestamp updated_at
    }

    audit_log {
        int id PK
        int user_id FK
        string action
        string table_name
        int record_id
        json old_values
        json new_values
        string ip_address
        text user_agent
        timestamp created_at
    }

    users ||--o{ user_devices : "owns / يمتلك"
    users ||--|| user_wallet : "has / لديه"
    users ||--o{ transactions : "performs / يجري"
    users ||--o{ user_redemptions : "redeems / يسترد"
    users ||--o{ ai_predictions : "triggers / يشغل"
    users ||--o{ audit_log : "generates / يولد"
    users ||--o{ recycling_events : "creates / ينشئ"
    
    device_categories ||--o{ device_models : "categorizes / يصنف"
    device_brands ||--o{ device_models : "manufactures / يصنع"
    
    device_models ||--o{ user_devices : "instantiates / يحدد نوع"
    device_models ||--o{ market_prices : "has historical / لديه أسعار"
    device_models ||--o{ ai_training_data : "trains model / يدرب الذكاء"
    
    user_devices ||--o{ recycling_records : "undergoes / يمر بـ"
    
    recycling_centers ||--o{ recycling_records : "processes / يعالج"
    
    recycling_records ||--o{ recycling_events : "logs timeline / يسجل أحداث"
    
    rewards ||--o{ user_redemptions : "cataloged in / مدرج في"
```

---

## 2. Relationships Explanation | شرح العلاقات وقواعد ربط البيانات

The database design follows a strict relational paradigm, normalized up to 3NF to avoid redundancy. Here is a breakdown of the relationships:

### 1. User Ecosystem (منظومة المستخدم)
* **Users & User Wallet (1:1)**: Every user has exactly one wallet (`user_wallet`) where points and cash balances are updated instantly when recycling occurs.
* **Users & User Devices (1:N)**: A user can own and list multiple physical devices (`user_devices`) for evaluation.
* **Users & Transactions (1:N)**: A user has a transaction log (`transactions`) showing all history of points earned, spent, or cashed out.
* **Users & Redemptions (1:N)**: A user can redeem multiple vouchers (`user_redemptions`) from the rewards catalog.

### 2. Device Catalog & AI Engine (كتالوج الأجهزة ومحرك الذكاء الاصطناعي)
* **Categories/Brands & Device Models (1:N)**: A category (like Smartphone) or a brand (like Apple) has multiple specific models (`device_models`), storing default eco-scores, screen size, recyclability rate, and base values.
* **Device Models & User Devices (1:N)**: A physical user device (`user_devices`) maps to a cataloged model (`device_models`).
* **Device Models & AI Training Data (1:N)**: Images and features of models are stored in `ai_training_data` to continuously improve our object recognition.
* **Users & AI Predictions (1:N)**: Every scan made by a user using the camera registers in `ai_predictions` with high-accuracy logs.

### 3. Recycling & Supply Chain (منظومة إعادة التدوير وسلاسل الإمداد)
* **User Devices & Recycling Records (1:1 or 1:N)**: A user device submitted for recycling generates a tracking record (`recycling_records`).
* **Recycling Centers & Records (1:N)**: A local recycling center (`recycling_centers`) processes multiple recycling records.
* **Recycling Records & Events (1:N)**: To enable Uber-like real-time tracking, each recycling record has multiple timeline logs (`recycling_events`) reflecting current shipping status, transit, and material extraction details.

---

## 3. Data Dictionary | قاموس البيانات بالتفصيل

Below is the complete data dictionary representing all tables, field definitions, data types, constraints, and descriptions in both English and Arabic.

---

### Table 1: `users` (المستخدمون)
Stores basic user profiles, credentials, and roles.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Unique identifier for the user | المعرف الفريد للمستخدم |
| `name` | VARCHAR(255) | NOT NULL | User's full name | الاسم الكامل للمستخدم |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | User's unique email | البريد الإلكتروني للمستخدم |
| `phone` | VARCHAR(20) | NULL | Contact phone number | رقم الهاتف للتواصل |
| `password_hash` | VARCHAR(255) | NOT NULL | Securely hashed password | رمز المرور المشفر بأمان |
| `address` | TEXT | NULL | Default physical address | عنوان السكن للمستخدم |
| `city` | VARCHAR(100) | NULL | Resident city | مدينة السكن |
| `country` | VARCHAR(100) | DEFAULT 'Egypt' | Resident country | بلد الإقامة |
| `user_type` | ENUM | 'individual', 'business' | Type of user account | نوع حساب المستخدم (فرد أو شركة) |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date of registration | تاريخ تسجيل الحساب |

---

### Table 2: `device_categories` (تصنيفات الأجهزة)
Defines device classes (Smartphones, Laptops, etc.) for easy browsing and UI display.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Category unique identifier | المعرف الفريد للتصنيف |
| `name` | VARCHAR(100) | NOT NULL | Category name (e.g. Laptop) | اسم التصنيف (مثل: لابتوب) |
| `description` | TEXT | NULL | Detailed category description | وصف تفصيلي للتصنيف |
| `icon` | VARCHAR(50) | NULL | UI emoji or icon identifier | الأيقونة أو الإيموجي الخاص بالواجهة |

---

### Table 3: `device_brands` (العلامات التجارية)
Manufacturer brands available on E-Loop.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Brand unique identifier | المعرف الفريد للعلامة التجارية |
| `name` | VARCHAR(100) | NOT NULL | Brand name (Apple, Samsung) | اسم العلامة (أبل، سامسونج) |
| `logo_url` | VARCHAR(255) | NULL | URL to brand logo | رابط شعار الشركة المصنعة |
| `country` | VARCHAR(100) | NULL | Country of origin | بلد منشأ العلامة التجارية |
| `website` | VARCHAR(255) | NULL | Brand official website | الموقع الرسمي للعلامة التجارية |

---

### Table 4: `device_models` (موديلات الأجهزة)
The master catalog of hardware specifications, baseline values, and eco-scores.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Model unique identifier | المعرف الفريد لموديل الجهاز |
| `category_id` | INT | FK -> `device_categories(id)` | Associated category ID | رقم التصنيف التابع له |
| `brand_id` | INT | FK -> `device_brands(id)` | Associated brand ID | رقم العلامة التجارية التابع لها |
| `model_name` | VARCHAR(255) | NOT NULL | Model designation (iPhone 15) | اسم الموديل (مثل: iPhone 15) |
| `release_year` | INT | NULL | Release year of the device | سنة إطلاق الجهاز في السوق |
| `screen_size` | DECIMAL(4,1) | NULL | Screen size in inches | حجم الشاشة بالبوصة |
| `storage_options` | JSON | NULL | Supported storage (128GB, etc.) | خيارات مساحة التخزين المدعومة |
| `color_options` | JSON | NULL | Available colors | الألوان المتاحة للجهاز |
| `base_value` | DECIMAL(10,2) | NULL | Estimate value of new condition | القيمة المقدرة للجهاز وهو جديد |
| `eco_score` | INT | CHECK (0-100) | Environmental impact score | تقييم الأثر البيئي للجهاز |
| `recyclability_score` | INT | CHECK (0-100) | Recyclability percentage | نسبة قابلية الجهاز لإعادة التدوير |
| `materials` | JSON | NULL | Material breakdown (Gold, etc.) | نسب المواد الثمينة (ذهب، نحاس) |
| `specifications` | JSON | NULL | Technical hardware specs | المواصفات التقنية التفصيلية |

---

### Table 5: `user_devices` (أجهزة المستخدمين)
Represents physical devices registered/scanned by users for valuation and recycling.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | User device identifier | معرف جهاز المستخدم |
| `user_id` | INT | FK -> `users(id)` | Device owner | معرف مالك الجهاز |
| `device_model_id`| INT | FK -> `device_models(id)`| Cataloged model | معرف موديل الجهاز من الكتالوج |
| `serial_number` | VARCHAR(100) | NULL | Hardware serial number | الرقم التسلسلي الفريد للجهاز |
| `condition_rating`| INT | CHECK (1-5) | Rating from 1 (broken) to 5 (new)| حالة الجهاز من 1 (تالف) لـ 5 (جديد) |
| `condition_notes`| TEXT | NULL | Specific wear-and-tear details | ملاحظات تفصيلية حول حالة الجهاز |
| `estimated_value` | DECIMAL(10,2) | NULL | Calculated payout value | القيمة المالية المقدرة حالياً |
| `images` | JSON | NULL | Uploaded device photos | صور مرفوعة للجهاز الفعلي |
| `status` | ENUM | 'active','sold','recycled','lost'| Listing lifecycle status | حالة الجهاز (نشط، مباع، تم تدويره) |

---

### Table 6: `recycling_centers` (مراكز إعادة التدوير)
Stores data on partner collection and processing facilities.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Center unique identifier | المعرف الفريد للمركز |
| `name` | VARCHAR(255) | NOT NULL | Recycling facility name | اسم مركز إعادة التدوير |
| `address` | TEXT | NOT NULL | Full physical address | العنوان الكامل للمركز |
| `city` | VARCHAR(100) | NULL | City of operations | المدينة المتواجد بها المركز |
| `latitude` | DECIMAL(10,8) | NULL | GPS latitude | الإحداثيات الجغرافية: خط العرض |
| `longitude` | DECIMAL(11,8) | NULL | GPS longitude | الإحداثيات الجغرافية: خط الطول |
| `phone` | VARCHAR(20) | NULL | Contact phone | رقم هاتف المركز |
| `operating_hours`| JSON | NULL | Center weekly opening hours | مواعيد العمل الأسبوعية |
| `services_offered`| JSON | NULL | Supported items for recycling | الخدمات المدعومة (مثلا: بطاريات فقط) |
| `rating` | DECIMAL(3,2) | NULL | Customer review rating | تقييم العملاء للمركز |
| `is_active` | BOOLEAN | DEFAULT TRUE | Operating status | حالة تشغيل المركز حالياً |

---

### Table 7: `recycling_records` (سجلات عمليات التدوير)
Tracks shipping, logistics, quality audits, environmental gains, and financial payouts.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Record identifier | المعرف الفريد لعملية التدوير |
| `user_device_id` | INT | FK -> `user_devices(id)` | Recycled device item | الجهاز الذي يتم تدويره |
| `recycling_center_id`| INT | FK -> `recycling_centers(id)`| Destination center | مركز التدوير المستلم للشحنة |
| `tracking_id` | VARCHAR(50) | UNIQUE, NOT NULL | Courier shipping track ID | رقم التتبع الخاص بالشحن |
| `pickup_address` | TEXT | NULL | Address for courier pickup | عنوان استلام الجهاز من العميل |
| `pickup_scheduled_time`| DATETIME| NULL | Scheduled pickup time | تاريخ وموعد الاستلام المجدول |
| `current_status` | ENUM | 'submitted', 'picked_up', 'in_transit', 'processing', 'quality_check', 'completed', 'cancelled' | Current processing state | الحالة اللوجستية والعملية الحالية للعملية |
| `final_value` | DECIMAL(10,2) | NULL | Approved final cash payout | القيمة المالية النهائية المعتمدة للصرف |
| `materials_recovered`| JSON | NULL | Detailed elements extracted | تفاصيل المعادن المستخلصة |
| `co2_saved` | DECIMAL(6,2) | NULL | Carbon footprint savings (kg) | كمية ثاني أكسيد الكربون المنقذة |
| `trees_equivalent`| DECIMAL(6,2) | NULL | CO2 offset equivalency in trees | ما يعادل زراعة عدد من الأشجار |
| `certificate_url`| VARCHAR(255) | NULL | Link to Green Recycling Cert | رابط شهادة إعادة التدوير الخضراء |

---

### Table 8: `user_wallet` (محفظة المستخدم)
Keeps aggregate balance, currency settings, level metrics, and career milestones.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Wallet ID | معرف المحفظة |
| `user_id` | INT | FK -> `users(id)`, UNIQUE | Owner user | معرف صاحب المحفظة |
| `points_balance` | INT | DEFAULT 0 | Current redeemable green points | رصيد النقاط الخضراء المتاحة للاسترداد |
| `cash_balance` | DECIMAL(10,2) | DEFAULT 0.00 | Current cash balance (EGP/USD) | الرصيد المالي المتاح للصرف كاش |
| `level` | INT | DEFAULT 1 | User eco-rank level | المستوى البيئي للمستخدم |
| `total_earned` | INT | DEFAULT 0 | Cumulative points earned | إجمالي النقاط المكتسبة طوال مسيرة الحساب |

---

### Table 9: `transactions` (المعاملات المالية)
Auditable ledger of points and cash movements.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Transaction ID | معرف المعاملة |
| `user_id` | INT | FK -> `users(id)` | Target user account | حساب المستخدم المعني بالعملية |
| `transaction_type`| ENUM | 'earned', 'spent', 'charged', 'cashed_out', 'refunded' | Action direction | نوع العملية (اكتساب، إنفاق، سحب كاش) |
| `amount` | DECIMAL(10,2) | NULL | Cash amount (if cash operation) | القيمة المالية الكاش (إن وجدت) |
| `points` | INT | NULL | Points amount | عدد النقاط المستهلكة أو المكتسبة |
| `reference_type` | ENUM | 'recycling', 'charge', 'redemption', 'cash_out' | Link source system | النظام المرجعي المسبب للعملية |
| `status` | ENUM | 'pending', 'completed', 'failed', 'cancelled' | Transfer transaction status | حالة المعاملة (معلقة، مكتملة، فشلت) |

---

### Table 10: `rewards` (كتالوج المكافآت)
Stores eligible redemptions, vouchers, and discounts.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Reward unique identifier | معرف الجائزة |
| `title` | VARCHAR(255) | NOT NULL | Reward name (e.g. Amazon Voucher) | عنوان الجائزة (مثال: قسيمة أمازون) |
| `points_cost` | INT | NOT NULL | Points required to redeem | النقاط المطلوبة للاستبدال |
| `cash_value` | DECIMAL(10,2) | NULL | Equivalent cash value | القيمة المالية المعادلة للجائزة |
| `category` | ENUM | 'voucher','cash','donation','discount','service' | Reward type | تصنيف الجائزة (تبرع، خصم، قسيمة شراء) |
| `partner_name` | VARCHAR(255) | NULL | Partner corporate name (e.g. Jumia) | اسم الشركة الشريكة المانحة للجائزة |

---

### Table 11: `ai_predictions` (عمليات كشف الذكاء الاصطناعي)
Real-time tracking and logging of AI scan requests made by the device scanner.

| Field Name (حقل) | Data Type (نوع) | Constraints (قيود) | Description (English) | الوصف بالعربية |
| :--- | :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Prediction event identifier | معرف عملية التنبؤ بالذكاء الاصطناعي |
| `user_id` | INT | FK -> `users(id)` | Initiating scanner user | معرف المستخدم الذي قام بالمسح |
| `predictions` | JSON | NULL | Class probabilities list from Model | القائمة الكاملة لاحتمالات تصنيف الأجهزة |
| `top_prediction` | VARCHAR(255) | NULL | Confirmed identified device class | النتيجة الأكثر ترجيحاً (مثال: لابتوب) |
| `confidence_score`| DECIMAL(5,4) | NULL | Top prediction accuracy rate | نسبة ثقة النموذج في النتيجة (0% - 100%) |
| `processing_time_ms`| INT | NULL | Inference latency in milliseconds | سرعة معالجة الصورة بالملي ثانية |

---

## 4. Key Database Constraints (سلامة البيانات والقيود)

1. **Entity Integrity (سلامة الكيانات)**: Every table has a Primary Key (`id`), ensuring uniquely addressable records.
2. **Referential Integrity (الربط المرجعي)**: Foreign Keys (`user_id`, `category_id`, `brand_id`, etc.) enforce database-level relational constraints. Deleting records from master tables will fail or cascade depending on the referential constraints to maintain database health.
3. **Domain Integrity (قيود المجال والمدى)**: 
   - `email` must be a valid unique address.
   - `eco_score` and `recyclability_score` are strictly constrained via `CHECK` constraints to values between `0` and `100`.
   - Wallet balances are protected by `CHECK (points_balance >= 0)` and `CHECK (cash_balance >= 0.00)` to ensure users can never spend more than their balance (overdraft prevention).
