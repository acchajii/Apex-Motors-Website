-- APEX MOTORS: High-Tech Car Dealership Management System (CDMS)
-- Compatible with SQLite, PostgreSQL, and MySQL

CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vin VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    brand VARCHAR(80) NOT NULL,
    model_year INTEGER NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    horsepower VARCHAR(30) NOT NULL,
    zero_to_sixty VARCHAR(20) NOT NULL,
    mileage VARCHAR(30) DEFAULT '0 mi',
    status VARCHAR(20) DEFAULT 'Available' CHECK (status IN ('Available', 'Reserved', 'Sold')),
    image_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name VARCHAR(120) NOT NULL,
    client_contact VARCHAR(120) NOT NULL,
    vehicle_id INTEGER NOT NULL,
    preferred_date VARCHAR(20) NOT NULL,
    inquiry_type VARCHAR(40) NOT NULL,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'Confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

INSERT OR IGNORE INTO vehicles (vin, name, brand, model_year, price, horsepower, zero_to_sixty, mileage, status, image_url) VALUES
('VIN-911RS01', 'Porsche 911 Carrera RS Heritage', 'Porsche', 2026, 245000, '518 HP', '3.0s', '120 mi', 'Available', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85'),
('VIN-AMGGT02', 'Mercedes-AMG GT Black Series', 'Mercedes-Benz', 2026, 325000, '720 HP', '2.9s', '45 mi', 'Available', 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1400&q=85'),
('VIN-AMV003', 'Aston Martin Vantage F1 Edition', 'Aston Martin', 2025, 189000, '528 HP', '3.5s', '890 mi', 'Reserved', 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1400&q=85'),
('VIN-M4CSL04', 'BMW M4 CSL Carbon Coupe', 'BMW', 2026, 142500, '543 HP', '3.4s', '15 mi', 'Available', 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1400&q=85'),
('VIN-RSGT05', 'Audi RS e-tron GT Performance', 'Audi', 2026, 147000, '637 HP', '3.1s', '210 mi', 'Available', 'https://images.unsplash.com/photo-1614200187524-dc4b892acf16?auto=format&fit=crop&w=1400&q=85'),
('VIN-FER006', 'Ferrari Roma Rosso Corsa', 'Ferrari', 2025, 275000, '612 HP', '3.3s', '1,120 mi', 'Sold', 'https://images.unsplash.com/photo-1592198084033-aade902d1aae?auto=format&fit=crop&w=1400&q=85');
