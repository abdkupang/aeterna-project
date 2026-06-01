-- =============================================
-- AETERNA - Database Schema & Seed Data
-- =============================================

CREATE DATABASE IF NOT EXISTS aeterna_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aeterna_db;

-- =============================================
-- TABLE: users
-- =============================================
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  avatar VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- TABLE: products
-- =============================================
CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  description TEXT DEFAULT NULL,
  category ENUM('kaos','polo','kemeja','hoodie','jaket','tote_bag','other') NOT NULL DEFAULT 'kaos',
  base_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  image VARCHAR(255) DEFAULT NULL,
  images JSON DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_customizable TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- TABLE: product_variants
-- =============================================
CREATE TABLE IF NOT EXISTS product_variants (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  size VARCHAR(10) NOT NULL,
  color VARCHAR(50) NOT NULL,
  color_hex VARCHAR(7) DEFAULT '#000000',
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  price_modifier DECIMAL(10,2) NOT NULL DEFAULT 0,
  sku VARCHAR(100) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_product_id (product_id)
) ENGINE=InnoDB;

-- =============================================
-- TABLE: orders
-- =============================================
CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  user_id INT UNSIGNED NOT NULL,
  status ENUM('pending','confirmed','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  shipping_cost DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  shipping_address TEXT NOT NULL,
  shipping_name VARCHAR(100) NOT NULL,
  shipping_phone VARCHAR(20) NOT NULL,
  payment_method VARCHAR(50) DEFAULT 'transfer',
  payment_status ENUM('unpaid','paid','refunded') DEFAULT 'unpaid',
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- =============================================
-- TABLE: order_details
-- =============================================
CREATE TABLE IF NOT EXISTS order_details (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  variant_id INT UNSIGNED DEFAULT NULL,
  product_name VARCHAR(200) NOT NULL,
  variant_info VARCHAR(100) DEFAULT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  unit_price DECIMAL(12,2) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL,
  INDEX idx_order_id (order_id)
) ENGINE=InnoDB;

-- =============================================
-- TABLE: custom_prints
-- =============================================
CREATE TABLE IF NOT EXISTS custom_prints (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  order_id INT UNSIGNED DEFAULT NULL,
  product_id INT UNSIGNED DEFAULT NULL,
  design_file VARCHAR(255) DEFAULT NULL,
  design_notes TEXT DEFAULT NULL,
  print_location ENUM('front','back','both','sleeve_left','sleeve_right','chest') DEFAULT 'front',
  print_technique ENUM('sablon','dtg','bordir','vinyl') DEFAULT 'sablon',
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  estimated_price DECIMAL(12,2) DEFAULT NULL,
  status ENUM('draft','submitted','reviewed','approved','rejected') DEFAULT 'draft',
  admin_notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- =============================================
-- TABLE: cart_items
-- =============================================
CREATE TABLE IF NOT EXISTS cart_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  variant_id INT UNSIGNED DEFAULT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL,
  UNIQUE KEY unique_cart_item (user_id, product_id, variant_id)
) ENGINE=InnoDB;

-- =============================================
-- SEED DATA
-- =============================================

-- Users (password = "password" hashed with bcrypt rounds=10)
INSERT INTO users (name, email, password, phone, address, role) VALUES
('Admin Aeterna', 'admin@aeterna.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081234567890', 'Jl. Batam Centre No. 1, Batam, Kepulauan Riau', 'admin'),
('Budi Santoso', 'budi@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081298765432', 'Jl. Nagoya Hill No. 5, Batam', 'user'),
('Sari Dewi', 'sari@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081387654321', 'Jl. Batuaji Raya No. 12, Batam', 'user'),
('Rizky Pratama', 'rizky@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '081476543210', 'Jl. Batu Besar No. 8, Batam', 'user');

-- Products
INSERT INTO products (name, slug, description, category, base_price, image, is_active, is_customizable) VALUES
('Kaos Polos Cotton Combed 30s', 'kaos-polos-cotton-combed-30s', 'Kaos polos premium berbahan Cotton Combed 30s yang lembut dan nyaman dipakai sehari-hari. Tersedia dalam berbagai pilihan warna cerah maupun netral. Cocok untuk sablon custom maupun dipakai langsung.', 'kaos', 75000, 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600', 1, 1),
('Kaos Oversize Cotton Combed 24s', 'kaos-oversize-cotton-combed-24s', 'Kaos oversize dengan bahan Cotton Combed 24s yang lebih tebal. Potongan longgar dan stylish, perfect untuk tampilan streetwear masa kini.', 'kaos', 95000, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600', 1, 1),
('Polo Shirt Premium Pique', 'polo-shirt-premium-pique', 'Polo shirt dengan bahan Pique Cotton berkualitas tinggi. Kerah rapi dan tombol kokoh, cocok untuk formal maupun casual. Tersedia dalam berbagai warna klasik.', 'polo', 145000, 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600', 1, 1),
('Kemeja Katun Polos', 'kemeja-katun-polos', 'Kemeja katun polos dengan bahan yang breathable dan nyaman. Potongan slim fit modern, cocok untuk kerja maupun acara kasual. Anti kusut dan mudah dirawat.', 'kemeja', 175000, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600', 1, 1),
('Hoodie Fleece Premium', 'hoodie-fleece-premium', 'Hoodie berbahan Fleece premium yang hangat dan nyaman. Dilengkapi kantong depan dan tali hoodie yang kokoh. Tersedia dalam berbagai warna trendy.', 'hoodie', 250000, 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600', 1, 1),
('Jaket Bomber Varsity', 'jaket-bomber-varsity', 'Jaket bomber dengan desain varsity yang stylish. Bahan outer polyester dengan lining yang hangat. Cocok untuk tampilan kasual sehari-hari.', 'jaket', 320000, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600', 1, 1),
('Tote Bag Canvas Premium', 'tote-bag-canvas-premium', 'Tote bag berbahan canvas tebal yang kuat dan tahan lama. Kapasitas besar dengan tali yang nyaman. Sangat cocok untuk sablon custom dengan desain apapun.', 'tote_bag', 55000, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', 1, 1),
('Kaos Raglan 3/4 Lengan', 'kaos-raglan-34-lengan', 'Kaos raglan dengan lengan 3/4 yang stylish. Kombinasi dua warna yang menarik, bahan Cotton Combed 30s yang nyaman dan menyerap keringat.', 'kaos', 85000, 'https://images.unsplash.com/photo-1618354691229-88d47f285158?w=600', 1, 1);

-- Product Variants
-- Kaos Polos (product_id=1)
INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES
(1, 'S', 'Putih', '#FFFFFF', 50, 0, 'KPC30-S-WHT'),
(1, 'M', 'Putih', '#FFFFFF', 75, 0, 'KPC30-M-WHT'),
(1, 'L', 'Putih', '#FFFFFF', 60, 0, 'KPC30-L-WHT'),
(1, 'XL', 'Putih', '#FFFFFF', 40, 5000, 'KPC30-XL-WHT'),
(1, 'XXL', 'Putih', '#FFFFFF', 20, 10000, 'KPC30-XXL-WHT'),
(1, 'S', 'Hitam', '#1a1a1a', 50, 0, 'KPC30-S-BLK'),
(1, 'M', 'Hitam', '#1a1a1a', 80, 0, 'KPC30-M-BLK'),
(1, 'L', 'Hitam', '#1a1a1a', 65, 0, 'KPC30-L-BLK'),
(1, 'XL', 'Hitam', '#1a1a1a', 45, 5000, 'KPC30-XL-BLK'),
(1, 'S', 'Navy', '#1B2A4A', 40, 0, 'KPC30-S-NVY'),
(1, 'M', 'Navy', '#1B2A4A', 55, 0, 'KPC30-M-NVY'),
(1, 'L', 'Navy', '#1B2A4A', 50, 0, 'KPC30-L-NVY'),
(1, 'S', 'Abu-abu', '#808080', 35, 0, 'KPC30-S-GRY'),
(1, 'M', 'Abu-abu', '#808080', 50, 0, 'KPC30-M-GRY'),
(1, 'L', 'Abu-abu', '#808080', 45, 0, 'KPC30-L-GRY'),
(1, 'S', 'Maroon', '#800000', 30, 0, 'KPC30-S-MRN'),
(1, 'M', 'Maroon', '#800000', 45, 0, 'KPC30-M-MRN'),
(1, 'L', 'Maroon', '#800000', 40, 0, 'KPC30-L-MRN');

-- Kaos Oversize (product_id=2)
INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES
(2, 'M', 'Putih', '#FFFFFF', 40, 0, 'KOC24-M-WHT'),
(2, 'L', 'Putih', '#FFFFFF', 50, 0, 'KOC24-L-WHT'),
(2, 'XL', 'Putih', '#FFFFFF', 35, 5000, 'KOC24-XL-WHT'),
(2, 'M', 'Hitam', '#1a1a1a', 45, 0, 'KOC24-M-BLK'),
(2, 'L', 'Hitam', '#1a1a1a', 55, 0, 'KOC24-L-BLK'),
(2, 'XL', 'Hitam', '#1a1a1a', 30, 5000, 'KOC24-XL-BLK'),
(2, 'M', 'Cream', '#F5F5DC', 30, 0, 'KOC24-M-CRM'),
(2, 'L', 'Cream', '#F5F5DC', 40, 0, 'KOC24-L-CRM');

-- Polo Shirt (product_id=3)
INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES
(3, 'S', 'Putih', '#FFFFFF', 25, 0, 'PSP-S-WHT'),
(3, 'M', 'Putih', '#FFFFFF', 35, 0, 'PSP-M-WHT'),
(3, 'L', 'Putih', '#FFFFFF', 30, 0, 'PSP-L-WHT'),
(3, 'XL', 'Putih', '#FFFFFF', 20, 10000, 'PSP-XL-WHT'),
(3, 'S', 'Navy', '#1B2A4A', 20, 0, 'PSP-S-NVY'),
(3, 'M', 'Navy', '#1B2A4A', 30, 0, 'PSP-M-NVY'),
(3, 'L', 'Navy', '#1B2A4A', 25, 0, 'PSP-L-NVY'),
(3, 'S', 'Hitam', '#1a1a1a', 20, 0, 'PSP-S-BLK'),
(3, 'M', 'Hitam', '#1a1a1a', 30, 0, 'PSP-M-BLK'),
(3, 'L', 'Hitam', '#1a1a1a', 25, 0, 'PSP-L-BLK');

-- Kemeja (product_id=4)
INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES
(4, 'S', 'Putih', '#FFFFFF', 20, 0, 'KKP-S-WHT'),
(4, 'M', 'Putih', '#FFFFFF', 30, 0, 'KKP-M-WHT'),
(4, 'L', 'Putih', '#FFFFFF', 25, 0, 'KKP-L-WHT'),
(4, 'XL', 'Putih', '#FFFFFF', 15, 15000, 'KKP-XL-WHT'),
(4, 'S', 'Biru Muda', '#87CEEB', 15, 0, 'KKP-S-LBL'),
(4, 'M', 'Biru Muda', '#87CEEB', 25, 0, 'KKP-M-LBL'),
(4, 'L', 'Biru Muda', '#87CEEB', 20, 0, 'KKP-L-LBL');

-- Hoodie (product_id=5)
INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES
(5, 'S', 'Hitam', '#1a1a1a', 20, 0, 'HFP-S-BLK'),
(5, 'M', 'Hitam', '#1a1a1a', 30, 0, 'HFP-M-BLK'),
(5, 'L', 'Hitam', '#1a1a1a', 25, 0, 'HFP-L-BLK'),
(5, 'XL', 'Hitam', '#1a1a1a', 15, 20000, 'HFP-XL-BLK'),
(5, 'M', 'Abu-abu', '#808080', 25, 0, 'HFP-M-GRY'),
(5, 'L', 'Abu-abu', '#808080', 20, 0, 'HFP-L-GRY'),
(5, 'M', 'Navy', '#1B2A4A', 20, 0, 'HFP-M-NVY'),
(5, 'L', 'Navy', '#1B2A4A', 15, 0, 'HFP-L-NVY');

-- Jaket (product_id=6)
INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES
(6, 'M', 'Hitam', '#1a1a1a', 15, 0, 'JBV-M-BLK'),
(6, 'L', 'Hitam', '#1a1a1a', 20, 0, 'JBV-L-BLK'),
(6, 'XL', 'Hitam', '#1a1a1a', 10, 25000, 'JBV-XL-BLK'),
(6, 'M', 'Navy', '#1B2A4A', 12, 0, 'JBV-M-NVY'),
(6, 'L', 'Navy', '#1B2A4A', 15, 0, 'JBV-L-NVY');

-- Tote Bag (product_id=7)
INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES
(7, 'One Size', 'Natural', '#F5F5DC', 80, 0, 'TBC-OS-NAT'),
(7, 'One Size', 'Hitam', '#1a1a1a', 60, 0, 'TBC-OS-BLK'),
(7, 'One Size', 'Navy', '#1B2A4A', 40, 0, 'TBC-OS-NVY');

-- Kaos Raglan (product_id=8)
INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_modifier, sku) VALUES
(8, 'S', 'Putih-Hitam', '#808080', 25, 0, 'KR34-S-WHB'),
(8, 'M', 'Putih-Hitam', '#808080', 35, 0, 'KR34-M-WHB'),
(8, 'L', 'Putih-Hitam', '#808080', 30, 0, 'KR34-L-WHB'),
(8, 'S', 'Putih-Navy', '#1B2A4A', 20, 0, 'KR34-S-WHN'),
(8, 'M', 'Putih-Navy', '#1B2A4A', 30, 0, 'KR34-M-WHN'),
(8, 'L', 'Putih-Navy', '#1B2A4A', 25, 0, 'KR34-L-WHN');

-- Sample Orders
INSERT INTO orders (order_number, user_id, status, subtotal, shipping_cost, total, shipping_address, shipping_name, shipping_phone, payment_method, payment_status) VALUES
('ORD-2024-001', 2, 'delivered', 150000, 15000, 165000, 'Jl. Nagoya Hill No. 5, Batam, Kepulauan Riau 29432', 'Budi Santoso', '081298765432', 'transfer', 'paid'),
('ORD-2024-002', 3, 'processing', 250000, 15000, 265000, 'Jl. Batuaji Raya No. 12, Batam, Kepulauan Riau 29433', 'Sari Dewi', '081387654321', 'transfer', 'paid'),
('ORD-2024-003', 4, 'pending', 95000, 15000, 110000, 'Jl. Batu Besar No. 8, Batam, Kepulauan Riau 29434', 'Rizky Pratama', '081476543210', 'transfer', 'unpaid'),
('ORD-2024-004', 2, 'shipped', 320000, 20000, 340000, 'Jl. Nagoya Hill No. 5, Batam, Kepulauan Riau 29432', 'Budi Santoso', '081298765432', 'transfer', 'paid');

-- Order Details
INSERT INTO order_details (order_id, product_id, variant_id, product_name, variant_info, quantity, unit_price, subtotal) VALUES
(1, 1, 2, 'Kaos Polos Cotton Combed 30s', 'M / Putih', 2, 75000, 150000),
(2, 5, 42, 'Hoodie Fleece Premium', 'M / Hitam', 1, 250000, 250000),
(3, 2, 19, 'Kaos Oversize Cotton Combed 24s', 'M / Putih', 1, 95000, 95000),
(4, 6, 50, 'Jaket Bomber Varsity', 'M / Hitam', 1, 320000, 320000);

-- Custom Prints
INSERT INTO custom_prints (user_id, order_id, product_id, design_notes, print_location, print_technique, quantity, estimated_price, status) VALUES
(2, 1, 1, 'Logo perusahaan di dada kiri, ukuran 10x10 cm, warna hitam', 'chest', 'sablon', 50, 3750000, 'approved'),
(3, NULL, 1, 'Desain abstrak geometris, full front, warna multicolor', 'front', 'dtg', 10, 950000, 'reviewed'),
(4, NULL, 7, 'Tulisan nama komunitas + logo, ukuran A4', 'front', 'sablon', 100, 5500000, 'submitted');
