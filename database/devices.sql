-- E-Loop Device Database
-- Complete database schema for real device management

-- Users Table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Egypt',
    user_type ENUM('individual', 'business') DEFAULT 'individual',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_user_type (user_type)
);

-- Device Categories
CREATE TABLE device_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Device Brands
CREATE TABLE device_brands (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    logo_url VARCHAR(255),
    country VARCHAR(100),
    website VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_name (name)
);

-- Device Models (Main Device Database)
CREATE TABLE device_models (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT FOREIGN KEY REFERENCES device_categories(id),
    brand_id INT FOREIGN KEY REFERENCES device_brands(id),
    model_name VARCHAR(255) NOT NULL,
    release_year INT,
    screen_size DECIMAL(4,1),
    storage_options JSON,
    color_options JSON,
    weight DECIMAL(6,2),
    dimensions JSON,
    base_value DECIMAL(10,2),
    eco_score INT CHECK (eco_score BETWEEN 0 AND 100),
    recyclability_score INT CHECK (recyclability_score BETWEEN 0 AND 100),
    materials JSON,
    image_urls JSON,
    specifications JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category_brand (category_id, brand_id),
    INDEX idx_model (model_name),
    INDEX idx_release_year (release_year)
);

-- User Devices
CREATE TABLE user_devices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT FOREIGN KEY REFERENCES users(id),
    device_model_id INT FOREIGN KEY REFERENCES device_models(id),
    serial_number VARCHAR(100),
    condition_rating INT CHECK (condition_rating BETWEEN 1 AND 5),
    condition_notes TEXT,
    estimated_value DECIMAL(10,2),
    images JSON,
    description TEXT,
    status ENUM('active', 'sold', 'recycled', 'lost') DEFAULT 'active',
    purchase_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_device_model (device_model_id),
    INDEX idx_status (status)
);

-- Market Prices (Dynamic Pricing)
CREATE TABLE market_prices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    device_model_id INT FOREIGN KEY REFERENCES device_models(id),
    condition_rating INT CHECK (condition_rating BETWEEN 1 AND 5),
    market_value DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'USD',
    source VARCHAR(100),
    date_effective DATE,
    expires_at DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_device_condition (device_model_id, condition_rating),
    INDEX idx_effective_date (date_effective)
);

-- Recycling Centers
CREATE TABLE recycling_centers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    phone VARCHAR(20),
    email VARCHAR(255),
    operating_hours JSON,
    services_offered JSON,
    rating DECIMAL(3,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_location (latitude, longitude),
    INDEX idx_city (city),
    INDEX idx_active (is_active)
);

-- Device Recycling Records
CREATE TABLE recycling_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_device_id INT FOREIGN KEY REFERENCES user_devices(id),
    recycling_center_id INT FOREIGN KEY REFERENCES recycling_centers(id),
    tracking_id VARCHAR(50) UNIQUE NOT NULL,
    pickup_address TEXT,
    pickup_scheduled_time DATETIME,
    pickup_completed_time DATETIME,
    facility_arrival_time DATETIME,
    processing_start_time DATETIME,
    quality_check_time DATETIME,
    completion_time DATETIME,
    current_status ENUM('submitted', 'picked_up', 'in_transit', 'processing', 'quality_check', 'completed', 'cancelled') DEFAULT 'submitted',
    current_location_lat DECIMAL(10,8),
    current_location_lng DECIMAL(11,8),
    driver_id INT,
    notes TEXT,
    final_value DECIMAL(10,2),
    materials_recovered JSON,
    co2_saved DECIMAL(6,2),
    trees_equivalent DECIMAL(6,2),
    certificate_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tracking_id (tracking_id),
    INDEX idx_user_device (user_device_id),
    INDEX idx_status (current_status),
    INDEX idx_recycling_center (recycling_center_id)
);

-- Recycling Events (Real-time Updates)
CREATE TABLE recycling_events (
    id INT PRIMARY KEY AUTO_INCREMENT,
    recycling_record_id INT FOREIGN KEY REFERENCES recycling_records(id),
    event_type ENUM('status_change', 'location_update', 'note_added', 'photo_uploaded') DEFAULT 'status_change',
    event_data JSON,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT FOREIGN KEY REFERENCES users(id),
    INDEX idx_recycling_record (recycling_record_id),
    INDEX idx_event_type (event_type),
    INDEX idx_timestamp (timestamp)
);

-- User Wallet
CREATE TABLE user_wallet (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT FOREIGN KEY REFERENCES users(id),
    points_balance INT DEFAULT 0,
    cash_balance DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    level INT DEFAULT 1,
    total_earned INT DEFAULT 0,
    total_spent INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    CONSTRAINT chk_points_nonnegative CHECK (points_balance >= 0),
    CONSTRAINT chk_cash_nonnegative CHECK (cash_balance >= 0)
);

-- Transactions
CREATE TABLE transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT FOREIGN KEY REFERENCES users(id),
    transaction_type ENUM('earned', 'spent', 'charged', 'cashed_out', 'refunded') DEFAULT 'earned',
    amount DECIMAL(10,2),
    points INT,
    description TEXT,
    reference_id VARCHAR(100),
    reference_type ENUM('recycling', 'charge', 'redemption', 'cash_out', 'refund'),
    status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    INDEX idx_user (user_id),
    INDEX idx_type (transaction_type),
    INDEX idx_status (status),
    INDEX idx_reference (reference_id, reference_type)
);

-- Rewards Catalog
CREATE TABLE rewards (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    points_cost INT NOT NULL,
    cash_value DECIMAL(10,2),
    category ENUM('voucher', 'cash', 'donation', 'discount', 'service') DEFAULT 'voucher',
    partner_name VARCHAR(255),
    partner_logo_url VARCHAR(255),
    redemption_url VARCHAR(255),
    terms TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    stock_quantity INT DEFAULT -1,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_points_cost (points_cost),
    INDEX idx_active (is_active)
);

-- User Redemptions
CREATE TABLE user_redemptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT FOREIGN KEY REFERENCES users(id),
    reward_id INT FOREIGN KEY REFERENCES rewards(id),
    points_used INT NOT NULL,
    redemption_code VARCHAR(100) UNIQUE,
    status ENUM('pending', 'completed', 'expired', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    INDEX idx_user (user_id),
    INDEX idx_reward (reward_id),
    INDEX idx_redemption_code (redemption_code)
);

-- AI Training Data
CREATE TABLE ai_training_data (
    id INT PRIMARY KEY AUTO_INCREMENT,
    device_model_id INT FOREIGN KEY REFERENCES device_models(id),
    image_url VARCHAR(255),
    image_data LONGBLOB,
    features JSON,
    confidence_score DECIMAL(5,4),
    is_verified BOOLEAN DEFAULT FALSE,
    training_set ENUM('train', 'validation', 'test') DEFAULT 'train',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_device_model (device_model_id),
    INDEX idx_confidence (confidence_score),
    INDEX idx_training_set (training_set)
);

-- AI Predictions Log
CREATE TABLE ai_predictions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT FOREIGN KEY REFERENCES users(id),
    image_data LONGBLOB,
    predictions JSON,
    top_prediction VARCHAR(255),
    confidence_score DECIMAL(5,4),
    processing_time_ms INT,
    model_version VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_confidence (confidence_score),
    INDEX idx_created_at (created_at)
);

-- System Settings
CREATE TABLE system_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    data_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_setting_key (setting_key)
);

-- Audit Log
CREATE TABLE audit_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT FOREIGN KEY REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100),
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_table (table_name),
    INDEX idx_created_at (created_at)
);

-- Insert initial data
INSERT INTO device_categories (name, description, icon) VALUES
('Smartphone', 'Mobile phones and smartphones', '📱'),
('Laptop', 'Notebook and laptop computers', '💻'),
('Tablet', 'Tablet computers', '📋'),
('Headphone', 'Audio headphones and earbuds', '🎧'),
('Smartwatch', 'Wearable smart devices', '⌚'),
('Camera', 'Digital cameras', '📷'),
('Gaming Console', 'Video gaming consoles', '🎮'),
('Monitor', 'Computer monitors', '🖥'),
('Keyboard', 'Computer keyboards', '⌨️'),
('Mouse', 'Computer mice', '🖱️');

INSERT INTO device_brands (name, country, website) VALUES
('Apple', 'USA', 'https://www.apple.com'),
('Samsung', 'South Korea', 'https://www.samsung.com'),
('Dell', 'USA', 'https://www.dell.com'),
('HP', 'USA', 'https://www.hp.com'),
('Lenovo', 'China', 'https://www.lenovo.com'),
('Sony', 'Japan', 'https://www.sony.com'),
('Microsoft', 'USA', 'https://www.microsoft.com'),
('LG', 'South Korea', 'https://www.lg.com'),
('Huawei', 'China', 'https://www.huawei.com');

-- Sample device models
INSERT INTO device_models (category_id, brand_id, model_name, release_year, base_value, eco_score, recyclability_score, materials, specifications) VALUES
-- Smartphones
(1, 1, 'iPhone 12 Pro', 2020, 250.00, 85, 92, '{"aluminum": "65%", "copper": "15%", "gold": "1%", "silver": "2%"}', '{"screen": "6.1", "storage": ["128GB", "256GB", "512GB"], "ram": "6GB", "camera": "12MP"}'),
(1, 1, 'iPhone 13', 2021, 350.00, 88, 93, '{"aluminum": "68%", "copper": "14%", "gold": "1%", "silver": "2%"}', '{"screen": "6.1", "storage": ["128GB", "256GB", "512GB", "1TB"], "ram": "6GB", "camera": "12MP"}'),
(1, 2, 'Galaxy S22', 2022, 220.00, 82, 88, '{"aluminum": "60%", "copper": "18%", "gold": "0.5%", "silver": "1.5%"}', '{"screen": "6.1", "storage": ["128GB", "256GB"], "ram": "8GB", "camera": "50MP"}'),
-- Laptops
(2, 1, 'MacBook Pro M1', 2020, 800.00, 90, 94, '{"aluminum": "70%", "copper": "15%", "gold": "1%", "silver": "2%"}', '{"screen": "13.3", "storage": ["256GB", "512GB", "1TB", "2TB"], "ram": ["8GB", "16GB", "32GB"], "processor": "Apple M1"}'),
(2, 3, 'Dell XPS 13', 2021, 450.00, 78, 85, '{"aluminum": "55%", "copper": "20%", "gold": "0.5%", "silver": "1%"}', '{"screen": "13.4", "storage": ["256GB", "512GB"], "ram": ["8GB", "16GB", "32GB"], "processor": "Intel Core i7"}'),
-- Tablets
(3, 1, 'iPad Air', 2020, 180.00, 83, 90, '{"aluminum": "65%", "copper": "15%", "gold": "1%", "silver": "2%"}', '{"screen": "10.9", "storage": ["64GB", "256GB"], "ram": "8GB", "camera": "12MP"}'),
(3, 2, 'Galaxy Tab S8', 2021, 150.00, 80, 87, '{"aluminum": "60%", "copper": "18%", "gold": "0.5%", "silver": "1.5%"}', '{"screen": "11.0", "storage": ["128GB", "256GB"], "ram": "8GB", "camera": "13MP"}'),
-- Headphones
(4, 1, 'AirPods Pro 2', 2022, 120.00, 87, 85, '{"plastic": "80%", "lithium": "5%"}', '{"type": "In-ear", "ANC": true}'),
(4, 1, 'AirPods 3', 2021, 90.00, 82, 80, '{"plastic": "85%", "lithium": "4%"}', '{"type": "In-ear", "ANC": false}');

-- Sample rewards
INSERT INTO rewards (title, description, points_cost, cash_value, category, partner_name, redemption_url) VALUES
('Amazon Egypt Voucher', '$5 voucher for Amazon Egypt purchases', 500, 5.00, 'voucher', 'Amazon Egypt', 'https://www.amazon.eg'),
('Careem Credit', 'AED 15 Careem ride credit', 300, 4.00, 'cash', 'Careem', 'https://www.careem.com'),
('Jumia Egypt Discount', '20% discount on Jumia Egypt', 750, 0.00, 'discount', 'Jumia Egypt', 'https://www.jumia.com.eg'),
('Plant a Tree', 'Plant a tree in your name in Egypt', 1000, 0.00, 'donation', 'Green Egypt Foundation', 'https://www.greenegypt.org'),
('E-Loop Discount', '20% discount on next recycling service', 200, 0.00, 'discount', 'E-Loop', 'https://eloop.com');

-- System settings
INSERT INTO system_settings (setting_key, setting_value, description, data_type, is_public) VALUES
('site_name', 'E-Loop', 'Website name', 'string', TRUE),
('default_currency', 'USD', 'Default currency', 'string', TRUE),
('points_to_currency_rate', '0.01', 'Points to USD conversion rate', 'number', TRUE),
('max_upload_size', '10485760', 'Maximum upload size in bytes', 'number', TRUE),
('ai_confidence_threshold', '70', 'Minimum AI confidence threshold', 'number', FALSE),
('enable_ai_training', 'false', 'Enable AI model training', 'boolean', FALSE),
('maintenance_mode', 'false', 'Site maintenance mode', 'boolean', FALSE);
