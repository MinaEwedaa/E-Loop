const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'eloop.db');
const db = new sqlite3.Database(dbPath);

const extraModels = [
    { brand: 'Samsung', models: [
        { name: 'Galaxy A52s 5G', value: 180, eco: 75 },
        { name: 'Galaxy A73 5G', value: 250, eco: 77 },
        { name: 'Galaxy M54', value: 200, eco: 74 },
        { name: 'Galaxy S21 FE', value: 230, eco: 76 }
    ]},
    { brand: 'Apple', models: [
        { name: 'iPhone SE (2022)', value: 250, eco: 85 },
        { name: 'iPhone SE (2020)', value: 120, eco: 70 },
        { name: 'iPhone 6s', value: 40, eco: 45 },
        { name: 'iPhone 6', value: 30, eco: 40 }
    ]},
    { brand: 'Xiaomi', models: [
        { name: 'Poco F5 Pro', value: 350, eco: 80 },
        { name: 'Poco X6 Pro', value: 280, eco: 79 },
        { name: 'Redmi 13C', value: 100, eco: 70 },
        { name: 'Redmi A3', value: 80, eco: 68 }
    ]},
    { brand: 'Realme', models: [
        { name: 'Realme GT 5', value: 450, eco: 82 },
        { name: 'Realme 12 Pro+', value: 350, eco: 80 },
        { name: 'Realme C67', value: 150, eco: 75 }
    ]},
    { brand: 'Infinix', models: [
        { name: 'Infinix Note 40 Pro', value: 220, eco: 72 },
        { name: 'Infinix Zero 30', value: 250, eco: 73 },
        { name: 'Infinix Hot 40', value: 130, eco: 70 }
    ]},
    { brand: 'Tecno', models: [
        { name: 'Tecno Camon 30 Premier', value: 300, eco: 74 },
        { name: 'Tecno Phantom V Flip', value: 500, eco: 76 },
        { name: 'Tecno Spark 20 Pro', value: 150, eco: 70 }
    ]},
    { brand: 'Nokia', models: [
        { name: 'Nokia G42', value: 150, eco: 90 },
        { name: 'Nokia X30', value: 250, eco: 88 },
        { name: 'Nokia XR21', value: 300, eco: 85 }
    ]}
];

db.serialize(() => {
    db.get("SELECT id FROM device_categories WHERE name = 'Smartphone'", (err, cat) => {
        const catId = cat.id;
        extraModels.forEach(entry => {
            db.get("SELECT id FROM device_brands WHERE name = ?", [entry.brand], (err, b) => {
                let brandId;
                if (!b) {
                    db.run("INSERT INTO device_brands (name) VALUES (?)", [entry.brand], function() {
                        brandId = this.lastID;
                        insertModels(brandId, catId, entry.models);
                    });
                } else {
                    brandId = b.id;
                    insertModels(brandId, catId, entry.models);
                }
            });
        });
    });
});

function insertModels(brandId, catId, models) {
    const stmt = db.prepare("INSERT OR IGNORE INTO device_models (category_id, brand_id, model_name, base_value, eco_score) VALUES (?, ?, ?, ?, ?)");
    models.forEach(m => {
        stmt.run(catId, brandId, m.name, m.value, m.eco);
    });
    stmt.finalize();
}
