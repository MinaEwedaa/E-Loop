const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'eloop.db');

// Delete existing database if it exists
if (fs.existsSync(dbPath)) {
    // fs.unlinkSync(dbPath); // Keep it for now or delete to refresh
}

const db = new sqlite3.Database(dbPath);

const schema = `
-- E-Loop Device Database Schema (SQLite Compatible)

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT,
    address TEXT,
    city TEXT,
    country TEXT DEFAULT 'Egypt',
    user_type TEXT DEFAULT 'individual',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS device_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS device_brands (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    logo_url TEXT,
    country TEXT,
    website TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS device_models (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    brand_id INTEGER,
    model_name TEXT NOT NULL,
    release_year INTEGER,
    screen_size REAL,
    storage_options TEXT,
    color_options TEXT,
    weight REAL,
    dimensions TEXT,
    base_value REAL,
    eco_score INTEGER,
    recyclability_score INTEGER,
    materials TEXT,
    image_urls TEXT,
    specifications TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES device_categories(id),
    FOREIGN KEY (brand_id) REFERENCES device_brands(id)
);

CREATE TABLE IF NOT EXISTS user_devices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    device_model_id INTEGER,
    serial_number TEXT,
    condition_rating INTEGER,
    condition_notes TEXT,
    estimated_value REAL,
    images TEXT,
    description TEXT,
    status TEXT DEFAULT 'active',
    purchase_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (device_model_id) REFERENCES device_models(id)
);

CREATE TABLE IF NOT EXISTS recycling_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_device_id INTEGER,
    recycling_center_id INTEGER,
    tracking_id TEXT UNIQUE NOT NULL,
    pickup_address TEXT,
    pickup_scheduled_time DATETIME,
    pickup_completed_time DATETIME,
    facility_arrival_time DATETIME,
    current_status TEXT DEFAULT 'submitted',
    notes TEXT,
    final_value REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_device_id) REFERENCES user_devices(id)
);

CREATE TABLE IF NOT EXISTS user_wallet (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    points_balance INTEGER DEFAULT 0,
    cash_balance REAL DEFAULT 0.00,
    currency TEXT DEFAULT 'USD',
    level INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
`;

const seedData = `
INSERT OR IGNORE INTO device_categories (name, description, icon) VALUES
('Smartphone', 'Mobile phones and smartphones', '📱'),
('Laptop', 'Notebook and laptop computers', '💻'),
('Tablet', 'Tablet computers', '📋'),
('Headphone', 'Audio headphones and earbuds', '🎧');

INSERT OR IGNORE INTO device_brands (name, country, website) VALUES
('Apple', 'USA', 'https://www.apple.com'),
('Samsung', 'South Korea', 'https://www.samsung.com'),
('Dell', 'USA', 'https://www.dell.com'),
('Sony', 'Japan', 'https://www.sony.com');

INSERT OR IGNORE INTO device_models (category_id, brand_id, model_name, release_year, base_value, eco_score, recyclability_score) VALUES
(1, 1, 'iPhone 12 Pro', 2020, 250.00, 85, 92),
(1, 1, 'iPhone 13', 2021, 350.00, 88, 93),
(1, 2, 'Galaxy S22', 2022, 220.00, 82, 88),
(2, 1, 'MacBook Pro M1', 2020, 800.00, 90, 94),
(2, 3, 'Dell XPS 13', 2021, 450.00, 78, 85),
(3, 1, 'iPad Air', 2020, 180.00, 83, 90),
(4, 1, 'AirPods Pro 2', 2022, 120.00, 87, 85),
(4, 1, 'AirPods 3', 2021, 90.00, 82, 80);

-- Default user and wallet
INSERT OR IGNORE INTO users (id, name, email) VALUES (1, 'Demo User', 'demo@eloop.com');
INSERT OR IGNORE INTO user_wallet (user_id, points_balance, cash_balance) VALUES (1, 1500, 25.00);
`;

db.serialize(() => {
    db.exec(schema, (err) => {
        if (err) {
            console.error('Error creating schema:', err.message);
        } else {
            console.log('Schema created successfully');
            db.exec(seedData, (err) => {
                if (err) {
                    console.error('Error seeding data:', err.message);
                } else {
                    console.log('Data seeded successfully');
                }
                db.close();
            });
        }
    });
});
