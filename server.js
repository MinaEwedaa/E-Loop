const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const multer = require('multer');
const axios = require('axios');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
// Inject FIREBASE_API_KEY into HTML files
app.use((req, res, next) => {
    if (req.path.endsWith('.html') || req.path === '/') {
        const targetPath = req.path === '/' ? '/index.html' : req.path;
        const filePath = path.join(__dirname, 'website', targetPath);
        if (fs.existsSync(filePath)) {
            let html = fs.readFileSync(filePath, 'utf8');
            const scriptTag = `<script>window.FIREBASE_API_KEY = '${process.env.FIREBASE_API_KEY || ''}';</script>`;
            html = html.replace('<head>', `<head>\n  ${scriptTag}`);
            return res.send(html);
        }
    }
    next();
});

app.use(express.static(path.join(__dirname, 'website')));

// Database setup
const dbPath = path.join(__dirname, 'database', 'eloop.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
    } else {
        console.log('Database connected successfully');
    }
});

// Multer for file uploads (if needed)
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit

// Input validation helper
const validateInput = (data, schema) => {
    const errors = [];
    for (const [field, rules] of Object.entries(schema)) {
        if (rules.required && (!data[field] || data[field].toString().trim() === '')) {
            errors.push(`${field} is required`);
        }
        if (rules.type && data[field] && typeof data[field] !== rules.type) {
            errors.push(`${field} must be of type ${rules.type}`);
        }
        if (rules.maxLength && data[field] && data[field].toString().length > rules.maxLength) {
            errors.push(`${field} must be at most ${rules.maxLength} characters`);
        }
        if (rules.pattern && data[field] && !rules.pattern.test(data[field])) {
            errors.push(`${field} format is invalid`);
        }
    }
    return errors;
};

// Routes

// AI Scanner Endpoint
app.post('/api/scan', async (req, res) => {
    try {
        const { image } = req.body; // base64 image

        // Validate image input
        if (!image) {
            return res.status(400).json({ error: 'No image data provided' });
        }
        if (typeof image !== 'string' || image.length < 100) {
            return res.status(400).json({ error: 'Invalid image format' });
        }

        const apiKey = process.env.OPENROUTER_API_KEY;
        if (!apiKey || apiKey === 'your_api_key_here') {
            console.log('No Real API Key provided. Returning error to trigger local MobileNet fallback.');
            return res.status(501).json({ error: 'No API key configured. Please use local fallback.' });
        }

        // Real AI call to OpenRouter (Gemini 2.0 Flash)
        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'google/gemini-2.0-flash-001',
            messages: [
                {
                    role: 'system',
                    content: 'You are an AI that provides exactly 1 of 3 estimations based on the image provided. \n1. If I give you a picture of a phone, the category MUST be "Smartphone".\n2. If I give you a picture of a headphone, earbuds, or an AirPods case, the category MUST be "Headphone".\n3. If I give you a picture of a laptop, the category MUST be "Laptop".\n\nReturn ONLY a JSON object with: {"model": "exact model name", "brand": "brand name", "category": "Smartphone" | "Headphone" | "Laptop", "confidence": 0-1}'
                },
                {
                    role: 'user',
                    content: [
                        { type: 'text', text: 'Provide your estimation. Is this a Smartphone, a Headphone, or a Laptop?' },
                        { type: 'image_url', image_url: { url: image } }
                    ]
                }
            ],
            response_format: { type: 'json_object' }

        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://eloop.com',
                'X-Title': 'E-Loop AI Scanner'
            }
        });

        const analysis = JSON.parse(response.data.choices[0].message.content);
        console.log('AI Identified:', analysis);
        res.json(analysis);

    } catch (error) {
        console.error('AI Analysis Error:', error.response?.data || error.message);
        res.status(500).json({ error: 'AI processing failed', details: error.message });
    }
});

// Pricing Endpoint
app.get('/api/price', (req, res) => {
    const { model, brand, condition } = req.query;

    // Validate input
    if (!model || model.trim().length === 0) {
        return res.status(400).json({ error: 'Model name is required' });
    }
    if (condition && (isNaN(condition) || condition < 1 || condition > 5)) {
        return res.status(400).json({ error: 'Condition must be between 1 and 5' });
    }

    db.get(`
        SELECT dm.*, dc.name as category_name, db.name as brand_name
        FROM device_models dm
        JOIN device_categories dc ON dm.category_id = dc.id
        JOIN device_brands db ON dm.brand_id = db.id
        WHERE dm.model_name LIKE ? OR ? LIKE '%' || dm.model_name || '%'
        LIMIT 1
    `, [`%${model}%`, model], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error' });

        // Provide a smart fallback if the exact model isn't in our 100-device DB
        if (!row) {
            return res.json({
                model: model || 'Unknown Device',
                brand: brand || 'Unknown Brand',
                category: 'Electronics',
                baseValue: 150, // Generic fallback price
                finalPrice: 100,
                ecoScore: 50
            });
        }

        // Apply simple condition logic
        const conditionMap = { 1: 0.3, 2: 0.5, 3: 0.7, 4: 0.85, 5: 1.0 };
        const multiplier = conditionMap[condition] || 0.7;
        const finalPrice = row.base_value * multiplier;

        res.json({
            model: row.model_name,
            brand: row.brand_name,
            category: row.category_name,
            baseValue: row.base_value,
            finalPrice: Math.round(finalPrice),
            ecoScore: row.eco_score
        });
    });
});


// User Wallet Endpoint
app.get('/api/wallet/:userId', (req, res) => {
    const { userId } = req.params;

    // Validate userId
    if (!userId || isNaN(userId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
    }

    db.get('SELECT * FROM user_wallet WHERE user_id = ?', [userId], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(row || { points_balance: 0, cash_balance: 0 });
    });
});

// Tracking Endpoint
app.get('/api/tracking/:trackingId', (req, res) => {
    const { trackingId } = req.params;

    // Validate trackingId
    if (!trackingId || trackingId.trim().length === 0) {
        return res.status(400).json({ error: 'Tracking ID is required' });
    }

    db.get(`
        SELECT rr.*, ud.estimated_value, ud.condition_rating, dm.model_name, dm.category_id, dc.name as category_name
        FROM recycling_records rr
        JOIN user_devices ud ON rr.user_device_id = ud.id
        JOIN device_models dm ON ud.device_model_id = dm.id
        JOIN device_categories dc ON dm.category_id = dc.id
        WHERE rr.tracking_id = ?
    `, [trackingId], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (!row) return res.status(404).json({ error: 'Tracking record not found' });
        res.json(row);
    });
});

// Sell Device Endpoint (Create record)
app.post('/api/sell', (req, res) => {
    const { userId, modelName, condition, price, trackingId } = req.body;

    // Validate inputs
    const errors = validateInput({ modelName, condition, price }, {
        modelName: { required: true, type: 'string', maxLength: 100 },
        condition: { required: true, type: 'number' },
        price: { required: true, type: 'number' }
    });

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    // 1. Find device model id
    db.get('SELECT id FROM device_models WHERE model_name = ?', [modelName], (err, device) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        const deviceId = device ? device.id : 1; // Fallback to first device if not found

        // 2. Create user device
        db.run(`
            INSERT INTO user_devices (user_id, device_model_id, condition_rating, estimated_value, status)
            VALUES (?, ?, ?, ?, 'sold')
        `, [userId || 1, deviceId, condition || 5, price || 0], function (err) {
            if (err) return res.status(500).json({ error: 'Database error' });
            const userDeviceId = this.lastID;

            // 3. Create recycling record
            db.run(`
                INSERT INTO recycling_records (user_device_id, tracking_id, current_status, final_value)
                VALUES (?, ?, 'submitted', ?)
            `, [userDeviceId, trackingId, price || 0], (err) => {
                if (err) return res.status(500).json({ error: 'Database error' });

                // 4. Update wallet (simulated reward)
                const points = Math.floor((price || 0) * 10);
                db.run('UPDATE user_wallet SET points_balance = points_balance + ? WHERE user_id = ?', [points, userId || 1], (err) => {
                    if (err) console.error('Wallet update error:', err);
                });

                res.json({ success: true, trackingId, pointsAwarded: points });
            });
        });
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Helper function for simulated analysis removed as it interfered with proper local AI testing.

// Export for Vercel serverless; listen locally when run directly
if (require.main === module) {
    app.listen(port, () => {
        console.log(`E-Loop server running at http://localhost:${port}`);
    });
}

module.exports = app;
