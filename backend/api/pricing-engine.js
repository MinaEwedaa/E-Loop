// E-Loop AI Pricing Engine
// Dynamic pricing based on device condition, market trends, and AI analysis

const { Database } = require('sqlite3').verbose();
const path = require('path');

class PricingEngine {
    constructor() {
        this.db = new Database(path.join(__dirname, '../../database/eloop.db'));
        this.marketTrends = new Map();
        this.conditionMultipliers = {
            1: 0.3,  // Poor
            2: 0.5,  // Fair
            3: 0.7,  // Good
            4: 0.85, // Very Good
            5: 1.0   // Excellent
        };
        this.seasonalAdjustments = {
            'Q1': 1.0,   // Jan-Mar
            'Q2': 0.95,  // Apr-Jun (Ramadan demand)
            'Q3': 0.98,  // Jul-Sep (Back to school)
            'Q4': 1.05   // Oct-Dec (Holiday season)
        };
    }

    // Initialize pricing engine
    async initialize() {
        console.log('Initializing E-Loop Pricing Engine...');
        
        // Load market trends
        await this.loadMarketTrends();
        
        // Initialize database tables if needed
        await this.initializeDatabase();
        
        console.log('Pricing Engine initialized successfully');
    }

    // Load market trend data
    async loadMarketTrends() {
        try {
            const trends = await this.db.all(`
                SELECT device_model_id, AVG(market_value) as avg_price, 
                       COUNT(*) as volume, date_effective
                FROM market_prices 
                WHERE date_effective >= date('now', '-90 days')
                GROUP BY device_model_id, date_effective(date_effective, 'start of month')
                ORDER BY date_effective DESC
            `);
            
            trends.forEach(trend => {
                const key = `${trend.device_model_id}_${trend.date_effective}`;
                this.marketTrends.set(key, {
                    avgPrice: trend.avg_price,
                    volume: trend.volume,
                    trend: this.calculateTrend(trend)
                });
            });
            
            console.log(`Loaded ${trends.length} market trend data points`);
        } catch (error) {
            console.error('Error loading market trends:', error);
        }
    }

    // Calculate price trend
    calculateTrend(trendData) {
        // Simple trend calculation based on recent price movements
        if (trendData.length < 2) return 'stable';
        
        const recent = trendData.slice(0, 7); // Last 7 data points
        const older = trendData.slice(7, 14);
        
        const recentAvg = recent.reduce((sum, d) => sum + d.avg_price, 0) / recent.length;
        const olderAvg = older.reduce((sum, d) => sum + d.avg_price, 0) / older.length;
        
        const change = (recentAvg - olderAvg) / olderAvg;
        
        if (change > 0.05) return 'increasing';
        if (change < -0.05) return 'decreasing';
        return 'stable';
    }

    // Calculate device price based on AI analysis
    async calculateDevicePrice(deviceModelId, conditionRating, aiAnalysis = {}) {
        try {
            // Get device base info
            const device = await this.db.get(`
                SELECT dm.*, dc.name as category_name, db.name as brand_name
                FROM device_models dm
                JOIN device_categories dc ON dm.category_id = dc.id
                JOIN device_brands db ON dm.brand_id = db.id
                WHERE dm.id = ?
            `, [deviceModelId]);
            
            if (!device) {
                throw new Error('Device model not found');
            }

            // Get current market data
            const currentMarket = await this.getCurrentMarketPrice(deviceModelId);
            
            // Calculate base price
            let basePrice = device.base_value;
            
            // Apply AI analysis adjustments
            if (aiAnalysis.confidence && aiAnalysis.confidence > 0.8) {
                basePrice *= 1.05; // 5% premium for high confidence
            }
            
            if (aiAnalysis.detectedIssues && aiAnalysis.detectedIssues.length > 0) {
                basePrice *= 0.9; // 10% reduction for detected issues
            }
            
            // Apply condition multiplier
            const conditionMultiplier = this.conditionMultipliers[conditionRating] || 0.5;
            const adjustedPrice = basePrice * conditionMultiplier;
            
            // Apply market trend adjustment
            const trendAdjustment = this.getTrendAdjustment(deviceModelId);
            const marketAdjustedPrice = adjustedPrice * trendAdjustment;
            
            // Apply seasonal adjustment
            const currentQuarter = this.getCurrentQuarter();
            const seasonalMultiplier = this.seasonalAdjustments[currentQuarter] || 1.0;
            const finalPrice = marketAdjustedPrice * seasonalMultiplier;
            
            // Calculate eco-score impact
            const ecoBonus = this.calculateEcoBonus(device.eco_score, conditionRating);
            const finalPriceWithBonus = finalPrice + ecoBonus;
            
            // Ensure minimum price
            const minPrice = device.base_value * 0.1; // 10% of base value
            const finalCalculatedPrice = Math.max(finalPriceWithBonus, minPrice);
            
            return {
                deviceId: deviceModelId,
                deviceInfo: {
                    model: device.model_name,
                    brand: device.brand_name,
                    category: device.category_name,
                    baseValue: device.base_value,
                    ecoScore: device.eco_score
                },
                pricing: {
                    basePrice: basePrice,
                    conditionMultiplier: conditionMultiplier,
                    conditionRating: conditionRating,
                    trendAdjustment: trendAdjustment,
                    seasonalMultiplier: seasonalMultiplier,
                    ecoBonus: ecoBonus,
                    finalPrice: Math.round(finalCalculatedPrice * 100) / 100,
                    marketPrice: currentMarket?.avgPrice || basePrice,
                    priceRange: this.calculatePriceRange(finalCalculatedPrice, currentMarket?.avgPrice)
                },
                aiAnalysis: {
                    confidence: aiAnalysis.confidence || 0,
                    detectedIssues: aiAnalysis.detectedIssues || [],
                    processingTime: aiAnalysis.processingTime || 0
                },
                metadata: {
                    calculatedAt: new Date().toISOString(),
                    marketTrend: currentMarket?.trend || 'stable',
                    seasonalFactor: currentQuarter,
                    recommendation: this.generateRecommendation(finalCalculatedPrice, currentMarket?.avgPrice)
                }
            };
            
        } catch (error) {
            console.error('Error calculating device price:', error);
            throw error;
        }
    }

    // Get current market price for device
    async getCurrentMarketPrice(deviceModelId) {
        try {
            const marketData = await this.db.get(`
                SELECT AVG(market_value) as avg_price, 
                       COUNT(*) as recent_volume,
                       MAX(date_effective) as latest_date
                FROM market_prices 
                WHERE device_model_id = ? 
                  AND date_effective >= date('now', '-30 days')
            `, [deviceModelId]);
            
            return marketData || null;
        } catch (error) {
            console.error('Error getting market price:', error);
            return null;
        }
    }

    // Get trend adjustment factor
    getTrendAdjustment(deviceModelId) {
        const currentQuarter = this.getCurrentQuarter();
        const key = `${deviceModelId}_${this.getQuarterStart(currentQuarter)}`;
        const trendData = this.marketTrends.get(key);
        
        if (!trendData || !trendData.trend) return 1.0;
        
        switch (trendData.trend) {
            case 'increasing': return 1.05;
            case 'decreasing': return 0.95;
            default: return 1.0;
        }
    }

    // Calculate eco-score bonus
    calculateEcoBonus(ecoScore, conditionRating) {
        if (!ecoScore) return 0;
        
        // Higher eco-score and better condition = higher bonus
        const ecoMultiplier = ecoScore / 100;
        const conditionMultiplier = conditionRating / 5;
        
        const bonus = (ecoMultiplier * conditionMultiplier) * 20; // Max $20 bonus
        return Math.round(bonus * 100) / 100;
    }

    // Calculate price range
    calculatePriceRange(calculatedPrice, marketPrice) {
        if (!marketPrice) {
            return {
                min: calculatedPrice * 0.9,
                max: calculatedPrice * 1.1
            };
        }
        
        const variance = Math.abs(calculatedPrice - marketPrice) / marketPrice;
        const range = Math.max(0.1, variance); // Minimum 10% range
        
        return {
            min: Math.round(calculatedPrice * (1 - range) * 100) / 100,
            max: Math.round(calculatedPrice * (1 + range) * 100) / 100
        };
    }

    // Get current quarter
    getCurrentQuarter() {
        const month = new Date().getMonth() + 1;
        if (month <= 3) return 'Q1';
        if (month <= 6) return 'Q2';
        if (month <= 9) return 'Q3';
        return 'Q4';
    }

    // Get quarter start date
    getQuarterStart(quarter) {
        const year = new Date().getFullYear();
        const quarterStart = {
            'Q1': `${year}-01-01`,
            'Q2': `${year}-04-01`,
            'Q3': `${year}-07-01`,
            'Q4': `${year}-10-01`
        };
        return quarterStart[quarter] || `${year}-01-01`;
    }

    // Generate recommendation
    generateRecommendation(calculatedPrice, marketPrice) {
        if (!marketPrice) return 'Market data unavailable';
        
        const difference = ((calculatedPrice - marketPrice) / marketPrice) * 100;
        
        if (difference > 10) {
            return 'Excellent price - above market average';
        } else if (difference > 5) {
            return 'Good price - slightly above market';
        } else if (difference > -5) {
            return 'Fair price - around market average';
        } else if (difference > -10) {
            return 'Below market average - consider waiting';
        } else {
            return 'Significantly below market - sell now';
        }
    }

    // Update market prices (should be called periodically)
    async updateMarketPrices() {
        try {
            console.log('Updating market prices...');
            
            // Get recent transactions to establish new market prices
            const recentTransactions = await this.db.all(`
                SELECT device_model_id, condition_rating, 
                       AVG(final_value) as avg_price,
                       COUNT(*) as transaction_count
                FROM recycling_records rr
                JOIN user_devices ud ON rr.user_device_id = ud.id
                WHERE rr.completion_time >= date('now', '-30 days')
                  AND rr.status = 'completed'
                GROUP BY device_model_id, condition_rating
                HAVING transaction_count >= 3
            `);
            
            // Update market prices table
            for (const transaction of recentTransactions) {
                await this.db.run(`
                    INSERT OR REPLACE INTO market_prices 
                    (device_model_id, condition_rating, market_value, source, date_effective, expires_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                `, [
                    transaction.device_model_id,
                    transaction.condition_rating,
                    transaction.avg_price,
                    'transaction_data',
                    new Date().toISOString().split('T')[0],
                    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                ]);
            }
            
            console.log(`Updated ${recentTransactions.length} market price points`);
            
            // Clear trend cache to force reload
            this.marketTrends.clear();
            
        } catch (error) {
            console.error('Error updating market prices:', error);
        }
    }

    // Get pricing statistics
    async getPricingStats(deviceModelId, days = 30) {
        try {
            const stats = await this.db.get(`
                SELECT 
                    AVG(market_value) as avg_price,
                    MIN(market_value) as min_price,
                    MAX(market_value) as max_price,
                    COUNT(*) as data_points,
                    AVG(CASE WHEN date_effective >= date('now', '-${days} days') THEN market_value END) as recent_avg
                FROM market_prices 
                WHERE device_model_id = ?
            `, [deviceModelId]);
            
            return stats || null;
        } catch (error) {
            console.error('Error getting pricing stats:', error);
            return null;
        }
    }

    // Initialize database tables
    async initializeDatabase() {
        try {
            // Create market_prices table if not exists
            await this.db.run(`
                CREATE TABLE IF NOT EXISTS market_prices (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    device_model_id INTEGER NOT NULL,
                    condition_rating INTEGER CHECK (condition_rating BETWEEN 1 AND 5),
                    market_value DECIMAL(10,2) NOT NULL,
                    currency VARCHAR(3) DEFAULT 'USD',
                    source VARCHAR(100),
                    date_effective DATE NOT NULL,
                    expires_at DATE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (device_model_id) REFERENCES device_models(id)
                )
            `);
            
            console.log('Database tables initialized/verified');
        } catch (error) {
            console.error('Error initializing database:', error);
        }
    }

    // Close database connection
    close() {
        if (this.db) {
            this.db.close();
            console.log('Pricing Engine database connection closed');
        }
    }
}

module.exports = PricingEngine;
