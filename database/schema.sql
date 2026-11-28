-- OrderFlow AI — MySQL 8 / PostgreSQL-compatible schema (original demo seed data)
-- PostgreSQL: replace `INT PRIMARY KEY AUTO_INCREMENT` with `INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
-- and ENUM(...) with VARCHAR + CHECK or CREATE TYPE.

CREATE DATABASE IF NOT EXISTS orderflow_ai;

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE, phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','seller','admin') NOT NULL DEFAULT 'customer',
  shop_name VARCHAR(190),                       -- sellers only; NULL for customers
  address TEXT,
  email_verified BOOLEAN DEFAULT FALSE,         -- set TRUE after email OTP verification
  phone_verified BOOLEAN DEFAULT FALSE,         -- set TRUE after mobile OTP verification
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- OTP verification for Create Account (both roles verify email AND mobile).
-- The demo backend keeps these in-memory (see backend/routes/auth.js) and
-- returns the codes in the response for testing; in production store only
-- hashes and deliver codes via a real email/SMS provider.
CREATE TABLE otp_verifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(190) NOT NULL, phone VARCHAR(20) NOT NULL,
  email_otp_hash VARCHAR(255) NOT NULL, mobile_otp_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_otp_email_phone (email, phone), INDEX idx_otp_expires (expires_at)
);
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT, seller_id INT NOT NULL REFERENCES users(id),
  name VARCHAR(200) NOT NULL, description TEXT, price DECIMAL(10,2) NOT NULL, image_url VARCHAR(500),
  type ENUM('ready_to_sell','customizable') NOT NULL DEFAULT 'ready_to_sell',
  customization_fee DECIMAL(10,2) DEFAULT 0, options JSON, is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_products_seller (seller_id)
);
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT, order_no VARCHAR(30) NOT NULL UNIQUE,
  customer_id INT NOT NULL REFERENCES users(id), seller_id INT NOT NULL REFERENCES users(id),
  product_id INT NOT NULL REFERENCES products(id), quantity INT NOT NULL DEFAULT 1,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('placed','confirmed','custom_approved','paid','packed','shipped','in_transit','out_for_delivery','delivered','rejected') NOT NULL DEFAULT 'placed',
  is_custom BOOLEAN DEFAULT FALSE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_orders_customer (customer_id), INDEX idx_orders_seller_status (seller_id, status)
);
CREATE TABLE custom_requests (
  id INT PRIMARY KEY AUTO_INCREMENT, request_no VARCHAR(30) NOT NULL UNIQUE,
  order_id INT REFERENCES orders(id), customer_id INT NOT NULL REFERENCES users(id), product_id INT NOT NULL REFERENCES products(id),
  customization_text VARCHAR(200), color VARCHAR(80), font_style VARCHAR(80), reference_image VARCHAR(500),
  delivery_name VARCHAR(120), delivery_phone VARCHAR(20), delivery_address TEXT, pincode VARCHAR(10),
  status ENUM('pending','approved','rejected','revision_requested') NOT NULL DEFAULT 'pending',
  base_price DECIMAL(10,2), customization_fee DECIMAL(10,2), total_quote DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_custom_status (status)
);
CREATE TABLE chat_sessions (
  id INT PRIMARY KEY AUTO_INCREMENT, customer_id INT REFERENCES users(id), product_id INT REFERENCES products(id),
  state VARCHAR(60) DEFAULT 'start', context JSON,
  status ENUM('active','completed','forwarded_to_seller') DEFAULT 'active', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE chat_messages (
  id INT PRIMARY KEY AUTO_INCREMENT, session_id INT NOT NULL REFERENCES chat_sessions(id),
  sender ENUM('customer','bot','seller') NOT NULL, message TEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_msg_session (session_id)
);
CREATE TABLE payments (
  id INT PRIMARY KEY AUTO_INCREMENT, order_id INT NOT NULL REFERENCES orders(id), amount DECIMAL(10,2) NOT NULL,
  method ENUM('upi','card','cod','netbanking') DEFAULT 'upi', status ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
  transaction_ref VARCHAR(100), paid_at TIMESTAMP NULL
);
CREATE TABLE shipments (
  id INT PRIMARY KEY AUTO_INCREMENT, order_id INT NOT NULL REFERENCES orders(id),
  courier VARCHAR(100), tracking_id VARCHAR(60), tracking_url VARCHAR(300), current_hub VARCHAR(150),
  estimated_delivery DATE, status VARCHAR(60)
);
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT, user_id INT NOT NULL REFERENCES users(id), type VARCHAR(60) NOT NULL,
  channel ENUM('in_app','email','whatsapp') DEFAULT 'in_app', title VARCHAR(200), message TEXT,
  is_read BOOLEAN DEFAULT FALSE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_notif_user (user_id, is_read)
);

-- SEED (invented demo data; demo password hashes are placeholders — app store uses SHA-256, see backend/data/seed.js)
INSERT INTO users (id,name,email,phone,password_hash,role,shop_name,address,email_verified,phone_verified) VALUES
 (1,'Artisan Lane','seller@artisanlane.in','+91 91000 11111','$demo$seller123','seller','Artisan Lane','Kochi, Kerala',TRUE,TRUE),
 (2,'Priya Nair','priya@example.com','9820012345','$demo$customer123','customer',NULL,'14 Rose Villa, MG Road, Kochi - 682011',TRUE,TRUE);
INSERT INTO products (id,seller_id,name,description,price,type,customization_fee,options) VALUES
 (1,1,'Handcrafted Bamboo Desk Organizer','Customizable with engraved text & finish',1499,'customizable',200,'{"finishes":["Natural Bamboo","Walnut Finish","Ebony Stain"],"fonts":["Classic Serif","Modern Sans","Handwritten Script"]}'),
 (2,1,'Embroidered Canvas Sling Bag','Ready-to-ship everyday sling bag',1099,'ready_to_sell',0,'{}'),
 (3,1,'Hand-Painted Terracotta Planter','Personalized planter with hand-painted motif',749,'customizable',100,'{"colors":["Terracotta Red","Sage Green","Indigo"]}');
INSERT INTO orders (id,order_no,customer_id,seller_id,product_id,quantity,total_amount,status,is_custom,created_at) VALUES
 (7319,'AL-7319',2,1,1,1,1699,'in_transit',TRUE,'2026-11-20 11:05:00');
INSERT INTO custom_requests (id,request_no,order_id,customer_id,product_id,customization_text,color,font_style,status,base_price,customization_fee,total_quote) VALUES
 (582,'AL-CR-582',7319,2,1,'Focus & Flow — Priya','Walnut Finish','Classic Serif','approved',1499,200,1699);
INSERT INTO payments (order_id,amount,method,status,transaction_ref,paid_at) VALUES (7319,1699,'upi','paid','UPI/7319/OK','2026-11-21 09:40:00');
INSERT INTO shipments (order_id,courier,tracking_id,tracking_url,current_hub,estimated_delivery,status) VALUES
 (7319,'SwiftShip Logistics','SWF629417','https://swiftship.example/track/SWF629417','Kochi sorting centre','2026-11-26','in_transit');
