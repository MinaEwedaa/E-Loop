const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'eloop.db');
const db = new sqlite3.Database(dbPath);

const brands = [
    { name: 'Apple', models: [
        { name: 'iPhone 15 Pro Max', value: 950, eco: 95, category: 'Smartphone' },
        { name: 'iPhone 15 Pro', value: 850, eco: 94, category: 'Smartphone' },
        { name: 'iPhone 13', value: 450, eco: 83, category: 'Smartphone' },
        { name: 'AirPods Pro 2', value: 250, eco: 87, category: 'Headphone' },
        { name: 'AirPods 3', value: 180, eco: 82, category: 'Headphone' },
        { name: 'MacBook Pro M3', value: 1500, eco: 92, category: 'Laptop' },
        { name: 'MacBook Air M2', value: 900, eco: 90, category: 'Laptop' }
    ]},
    { name: 'Samsung', models: [
        { name: 'Galaxy S24 Ultra', value: 900, eco: 93, category: 'Smartphone' },
        { name: 'Galaxy S23', value: 450, eco: 85, category: 'Smartphone' },
        { name: 'Galaxy Buds 2 Pro', value: 150, eco: 80, category: 'Headphone' },
        { name: 'Galaxy Book 3 Pro', value: 1100, eco: 84, category: 'Laptop' }
    ]},
    { name: 'Sony', models: [
        { name: 'WH-1000XM5', value: 350, eco: 82, category: 'Headphone' },
        { name: 'WH-1000XM4', value: 250, eco: 80, category: 'Headphone' }
    ]},
    { name: 'Dell', models: [
        { name: 'XPS 15', value: 1200, eco: 85, category: 'Laptop' },
        { name: 'Inspiron 14', value: 600, eco: 78, category: 'Laptop' }
    ]},
    { name: 'HP', models: [
        { name: 'Spectre x360', value: 1000, eco: 83, category: 'Laptop' },
        { name: 'Pavilion 15', value: 500, eco: 79, category: 'Laptop' }
    ]}
];

db.serialize(() => {
    console.log('Expanding database with 100+ devices...');
    
    // Map categories to IDs
    const categoryMap = {};
    db.all("SELECT id, name FROM device_categories", (err, rows) => {
        if (err) return console.error(err);
        rows.forEach(row => categoryMap[row.name] = row.id);

        // CLEAR OLD DATA FROM SCRATCH
        console.log('Clearing old device models from scratch...');
        db.run("DELETE FROM device_models", (err) => {
            if (err) return console.error(err);
            console.log('Old models cleared. Re-seeding...');
            
            brands.forEach(brand => {
            db.get("SELECT id FROM device_brands WHERE name = ?", [brand.name], (err, b) => {
                let brandId;
                if (!b) {
                    db.run("INSERT INTO device_brands (name) VALUES (?)", [brand.name], function() {
                        brandId = this.lastID;
                        insertModels(brandId, categoryMap, brand.models);
                    });
                } else {
                    brandId = b.id;
                    insertModels(brandId, categoryMap, brand.models);
                }
            });
        });
        });
    });
});

function insertModels(brandId, categoryMap, models) {
    const stmt = db.prepare("INSERT OR IGNORE INTO device_models (category_id, brand_id, model_name, base_value, eco_score) VALUES (?, ?, ?, ?, ?)");
    models.forEach(m => {
        const catId = categoryMap[m.category] || categoryMap['Smartphone'];
        stmt.run(catId, brandId, m.name, m.value, m.eco);
    });
    stmt.finalize();
    console.log(`Added ${models.length} models for brand ID ${brandId}`);
}
