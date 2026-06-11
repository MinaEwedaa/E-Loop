const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'eloop.db');
const db = new sqlite3.Database(dbPath);

const moreBrands = [
    { name: 'OnePlus', models: [
        { name: 'OnePlus 12', value: 700, eco: 90 },
        { name: 'OnePlus 12R', value: 500, eco: 88 },
        { name: 'OnePlus 11', value: 400, eco: 85 },
        { name: 'OnePlus 10 Pro', value: 300, eco: 82 },
        { name: 'OnePlus Nord 3', value: 250, eco: 80 }
    ]},
    { name: 'Oppo', models: [
        { name: 'Oppo Find X7 Ultra', value: 850, eco: 86 },
        { name: 'Oppo Find N3', value: 1100, eco: 84 },
        { name: 'Oppo Reno 11 Pro', value: 400, eco: 82 },
        { name: 'Oppo A78', value: 150, eco: 78 }
    ]},
    { name: 'Vivo', models: [
        { name: 'Vivo X100 Pro', value: 800, eco: 85 },
        { name: 'Vivo V30 Pro', value: 450, eco: 83 },
        { name: 'Vivo Y200', value: 180, eco: 75 }
    ]},
    { name: 'Motorola', models: [
        { name: 'Moto Edge 50 Pro', value: 550, eco: 88 },
        { name: 'Moto Razr 40 Ultra', value: 650, eco: 85 },
        { name: 'Moto G84', value: 180, eco: 80 }
    ]},
    { name: 'Sony Mobile', models: [
        { name: 'Xperia 1 V', value: 700, eco: 82 },
        { name: 'Xperia 5 V', value: 600, eco: 81 }
    ]},
    { name: 'Apple Legacy', models: [
        { name: 'iPhone X', value: 120, eco: 65 },
        { name: 'iPhone XR', value: 140, eco: 68 },
        { name: 'iPhone XS Max', value: 180, eco: 70 },
        { name: 'iPhone 8 Plus', value: 100, eco: 60 },
        { name: 'iPhone 7', value: 60, eco: 55 }
    ]},
    { name: 'Samsung Legacy', models: [
        { name: 'Galaxy S21 Ultra', value: 350, eco: 78 },
        { name: 'Galaxy S21', value: 220, eco: 75 },
        { name: 'Galaxy S20 FE', value: 180, eco: 72 },
        { name: 'Galaxy S10+', value: 120, eco: 65 },
        { name: 'Galaxy Note 10+', value: 150, eco: 68 }
    ]}
];

db.serialize(() => {
    db.get("SELECT id FROM device_categories WHERE name = 'Smartphone'", (err, cat) => {
        const catId = cat.id;
        moreBrands.forEach(brand => {
            const actualBrandName = brand.name.replace(' Legacy', '');
            db.get("SELECT id FROM device_brands WHERE name = ?", [actualBrandName], (err, b) => {
                let brandId;
                if (!b) {
                    db.run("INSERT INTO device_brands (name) VALUES (?)", [actualBrandName], function() {
                        brandId = this.lastID;
                        insertModels(brandId, catId, brand.models);
                    });
                } else {
                    brandId = b.id;
                    insertModels(brandId, catId, brand.models);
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
    console.log(`Added ${models.length} more models.`);
}
