-- ============================================================================
-- electronics_migration.sql
-- E-commerce → Electronics Store Database Migration
-- ============================================================================
-- DATABASE: e-commerce (existing AlwaysData database — DO NOT CREATE NEW)
-- BACKEND: Flask + PyMySQL (commerce.py)
--
-- PURPOSE:
--   Adapt the existing database schema for an electronics store while
--   preserving all existing records, accounts, orders, and payment data.
--
-- SAFE TO REVIEW: This file contains only DDL/DML statements. It does NOT
-- connect to any live database and does NOT execute automatically.
--
-- STRICT RULES OBSERVED:
--   1. No tables are dropped.
--   2. No data is truncated or deleted.
--   3. No existing IDs are reset.
--   4. No user accounts or payment records are deleted.
--   5. No database passwords or secrets are included.
--   6. No default administrator account or password is created.
--   7. All changes are conditional (check before alter/create) for resume safety.
--   8. Legacy product categories ('books','apparel') are preserved for existing
--      records. Electronics categories are added alongside them.
-- ============================================================================

USE `e-commerce`;

-- ----------------------------------------------------------------------------
-- 1. Add `price` column to product_variants (actual selling price per variant)
-- ----------------------------------------------------------------------------
-- The existing table has `price_adjustment` but no actual selling price.
-- Each variant must store its own actual selling price.
-- ----------------------------------------------------------------------------

SET @price_col_exists = (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'product_variants'
      AND column_name = 'price'
);

SET @sql = IF(@price_col_exists = 0,
    'ALTER TABLE `product_variants` ADD COLUMN `price` DECIMAL(10,2) DEFAULT NULL AFTER `stock_quantity`',
    'SELECT "product_variants.price already exists" AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- 2. Ensure `attributes` JSON column exists on product_variants
-- ----------------------------------------------------------------------------
-- Flexible specifications per variant (RAM, storage, capacity, etc.).
-- ----------------------------------------------------------------------------

SET @attrs_col_exists = (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'product_variants'
      AND column_name = 'attributes'
);

SET @sql = IF(@attrs_col_exists = 0,
    'ALTER TABLE `product_variants` ADD COLUMN `attributes` JSON DEFAULT NULL AFTER `price`',
    'SELECT "product_variants.attributes already exists" AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- 3. Add `variant_id` column to order_items (if missing)
-- ----------------------------------------------------------------------------
-- The backend inserts and selects order_items.variant_id. Add as nullable
-- for backward compatibility with existing order_items rows.
-- ----------------------------------------------------------------------------

SET @oi_col_exists = (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'order_items'
      AND column_name = 'variant_id'
);

SET @sql = IF(@oi_col_exists = 0,
    'ALTER TABLE `order_items` ADD COLUMN `variant_id` INT(11) DEFAULT NULL AFTER `product_id`',
    'SELECT "order_items.variant_id already exists" AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add index on variant_id if not present.
SET @oi_idx_exists = (
    SELECT COUNT(*)
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'order_items'
      AND index_name = 'idx_order_items_variant_id'
);

SET @sql = IF(@oi_idx_exists = 0,
    'ALTER TABLE `order_items` ADD KEY `idx_order_items_variant_id` (`variant_id`)',
    'SELECT "idx_order_items_variant_id already exists" AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add foreign key on variant_id → product_variants(id) if not present.
SET @oi_fk_exists = (
    SELECT COUNT(*)
    FROM information_schema.table_constraints
    WHERE table_schema = DATABASE()
      AND table_name = 'order_items'
      AND constraint_name = 'fk_order_items_variant'
      AND constraint_type = 'FOREIGN KEY'
);

SET @sql = IF(@oi_fk_exists = 0,
    'ALTER TABLE `order_items` ADD CONSTRAINT `fk_order_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)',
    'SELECT "fk_order_items_variant already exists" AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- 4. Expand products.category ENUM (keep legacy + add electronics)
-- ----------------------------------------------------------------------------
-- Legacy categories 'books' and 'apparel' are preserved for existing records.
-- New electronics categories: TVs, Laptops, Flash Drives, AirPods.
-- Existing products are NOT auto-converted.
-- ----------------------------------------------------------------------------
ALTER TABLE `products`
MODIFY COLUMN `category` ENUM('books','apparel','TVs','Laptops','Flash Drives','AirPods') NOT NULL;

-- ----------------------------------------------------------------------------
-- 5. Create admins table (if missing)
-- ----------------------------------------------------------------------------
-- Backend queries: admins(id, username, name, email, password, phone, role)
--   SELECT * FROM admins WHERE email=%s
--   SELECT * FROM admins WHERE id=%s AND role='superadmin'
--   INSERT INTO admins (username, email, password, phone, role) VALUES (...)
--   SELECT id,name,email FROM admins WHERE id=%s
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `admins` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(100) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) DEFAULT NULL,
    `role` ENUM('admin','superadmin') DEFAULT 'admin',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------------------------------------------------------
-- 6. Create cart table (if missing)
-- ----------------------------------------------------------------------------
-- Backend queries: cart(id, user_id, product_id, variant_id, quantity)
--   SELECT c.id, c.product_id, c.variant_id, c.quantity, ... FROM cart c ...
--   SELECT id, quantity FROM cart WHERE user_id=%s AND product_id=%s AND (...)
--   UPDATE cart SET quantity=%s WHERE id=%s
--   INSERT INTO cart (user_id, product_id, variant_id, quantity) VALUES (...)
--   DELETE FROM cart WHERE id=%s AND user_id=%s
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `cart` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `user_id` INT(11) NOT NULL,
    `product_id` INT(11) NOT NULL,
    `variant_id` INT(11) DEFAULT NULL,
    `quantity` INT(11) NOT NULL DEFAULT 1,
    PRIMARY KEY (`id`),
    KEY `idx_cart_user_id` (`user_id`),
    KEY `idx_cart_product_id` (`product_id`),
    KEY `idx_cart_variant_id` (`variant_id`),
    CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
    CONSTRAINT `fk_cart_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------------------------------------------------------
-- 7. Create wishlist table (if missing)
-- ----------------------------------------------------------------------------
-- Backend queries: wishlist(id, user_id, product_id)
--   SELECT w.id, w.product_id, p.title, p.price, p.image_url FROM wishlist w JOIN products p ...
--   SELECT id FROM wishlist WHERE user_id=%s AND product_id=%s
--   INSERT INTO wishlist (user_id, product_id) VALUES (%s, %s)
--   DELETE FROM wishlist WHERE id=%s AND user_id=%s
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `wishlist` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `user_id` INT(11) NOT NULL,
    `product_id` INT(11) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_wishlist_user_product` (`user_id`, `product_id`),
    KEY `idx_wishlist_user_id` (`user_id`),
    KEY `idx_wishlist_product_id` (`product_id`),
    CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `fk_wishlist_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================
    'SELECT "fk_order_items_variant already exists" AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- 3. Create admins table (if missing)
-- ----------------------------------------------------------------------------
-- Backend queries: admins(id, username, name, email, password, phone, role)
--   SELECT * FROM admins WHERE email=%s
--   SELECT * FROM admins WHERE id=%s AND role='superadmin'
--   INSERT INTO admins (username, email, password, phone, role) VALUES (...)
--   SELECT id,name,email FROM admins WHERE id=%s

CREATE TABLE IF NOT EXISTS `admins` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(100) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) DEFAULT NULL,
    `role` ENUM('admin','superadmin') DEFAULT 'admin',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------------------------------------------------------
-- 4. Create cart table (if missing)
-- ----------------------------------------------------------------------------
-- Backend queries: cart(id, user_id, product_id, variant_id, quantity)
--   SELECT c.id, c.product_id, c.variant_id, c.quantity, ... FROM cart c ...
--   SELECT id, quantity FROM cart WHERE user_id=%s AND product_id=%s AND (...)
--   UPDATE cart SET quantity=%s WHERE id=%s
--   INSERT INTO cart (user_id, product_id, variant_id, quantity) VALUES (...)
--   DELETE FROM cart WHERE id=%s AND user_id=%s

CREATE TABLE IF NOT EXISTS `cart` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `user_id` INT(11) NOT NULL,
    `product_id` INT(11) NOT NULL,
    `variant_id` INT(11) DEFAULT NULL,
    `quantity` INT(11) NOT NULL DEFAULT 1,
    PRIMARY KEY (`id`),
    KEY `idx_cart_user_id` (`user_id`),
    KEY `idx_cart_product_id` (`product_id`),
    KEY `idx_cart_variant_id` (`variant_id`),
    CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
    CONSTRAINT `fk_cart_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ----------------------------------------------------------------------------
-- 5. Create wishlist table (if missing)
-- ----------------------------------------------------------------------------
-- Backend queries: wishlist(id, user_id, product_id)
--   SELECT w.id, w.product_id, p.title, p.price, p.image_url FROM wishlist w JOIN products p ...
--   SELECT id FROM wishlist WHERE user_id=%s AND product_id=%s
--   INSERT INTO wishlist (user_id, product_id) VALUES (%s, %s)
--   DELETE FROM wishlist WHERE id=%s AND user_id=%s

CREATE TABLE IF NOT EXISTS `wishlist` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `user_id` INT(11) NOT NULL,
    `product_id` INT(11) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_wishlist_user_product` (`user_id`, `product_id`),
    KEY `idx_wishlist_user_id` (`user_id`),
    KEY `idx_wishlist_product_id` (`product_id`),
    CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `fk_wishlist_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================