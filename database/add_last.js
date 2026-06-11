const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/eloop.db');
db.run("INSERT INTO device_models (category_id, brand_id, model_name, base_value, eco_score) VALUES (1, 2, 'Galaxy S24 FE', 550, 91)", () => db.close());
