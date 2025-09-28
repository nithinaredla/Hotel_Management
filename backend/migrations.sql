-- migrations.sql

-- Users table for staff/admin (simple)
CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'staff',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Idempotency table
CREATE TABLE IF NOT EXISTS idempotency (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  idempotency_key VARCHAR(255) NOT NULL UNIQUE,
  method VARCHAR(10),
  route VARCHAR(255),
  response_body JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
