-- ============================================================================
-- database_verification.sql
-- E-commerce → Electronics Store Database Verification Queries
-- ============================================================================
-- DATABASE: e-commerce (existing AlwaysData database)
--
-- PURPOSE:
--   Verify that all required tables, columns, indexes, foreign keys, and
--   category values are present after running electronics_migration.sql.
--   Also confirms that existing records remain intact.
--
-- SAFE TO REVIEW: These are read-only SELECT queries. They do NOT modify
-- any data and do NOT connect to a live database automatically.
-- ============================================================================

USE `e-commerce`;

-- ----------------------------------------------------------------------------
-- 1. Verify all required tables exist
-- ----------------------------------------------------------------------------
SELECT
    TABLE_NAME,
    ENGINE,
    TABLE_ROWS AS approx_row_count
FROM information_schema.tables
WHERE table_schema = DATABASE()
  AND TABLE_NAME IN ('users','admins','products','product_variants','orders','order_items','mpesa_payments','cart','wishlist')
ORDER BY TABLE_NAME;

-- ----------------------------------------------------------------------------
-- 2. Verify required columns exist in each table
-- ----------------------------------------------------------------------------
SELECT
    TABLE_NAME,
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT
FROM information_schema.columns
WHERE table_schema = DATABASE()
  AND (
        (TABLE_NAME = 'users' AND COLUMN_NAME IN ('id','name','email','password_hash','role'))
     OR (TABLE_NAME = 'admins' AND COLUMN_NAME IN ('id','username','name','email','password','phone','role'))
     OR (TABLE_NAME = 'products' AND COLUMN_NAME IN ('id','title','description','price','category','image_url','created_at'))
     OR (TABLE_NAME = 'product_variants' AND COLUMN_NAME IN ('id','product_id','size','color','stock_quantity','price','attributes'))
     OR (TABLE_NAME = 'orders' AND COLUMN_NAME IN ('id','user_id','total_amount','status','created_at'))
     OR (TABLE_NAME = 'order_items' AND COLUMN_NAME IN ('id','order_id','product_id','variant_id','quantity','price_at_purchase'))
     OR (TABLE_NAME = 'mpesa_payments' AND COLUMN_NAME IN ('id','order_id','phone','amount','merchant_request_id','checkout_request_id','status','result_code','result_desc','receipt_number','paid_at','created_at'))
     OR (TABLE_NAME = 'cart' AND COLUMN_NAME IN ('id','user_id','product_id','variant_id','quantity'))
     OR (TABLE_NAME = 'wishlist' AND COLUMN_NAME IN ('id','user_id','product_id'))
     )
ORDER BY TABLE_NAME, ORDINAL_POSITION;

-- ----------------------------------------------------------------------------
-- 3. Verify product categories include electronics (legacy books/apparel allowed)
-- ----------------------------------------------------------------------------
SELECT DISTINCT `category` AS category_value
FROM `products`
ORDER BY `category`;

-- Count products per category
SELECT `category`, COUNT(*) AS product_count
FROM `products`
GROUP BY `category`
ORDER BY `category`;

-- Verify no categories exist outside the allowed set
SELECT `category` AS invalid_category
FROM `products`
WHERE `category` NOT IN ('books','apparel','TVs','Laptops','Flash Drives','AirPods');
-- (Expect empty result set)

-- ----------------------------------------------------------------------------
-- 4. Verify foreign keys are present
-- ----------------------------------------------------------------------------
SELECT
    TABLE_NAME,
    CONSTRAINT_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM information_schema.key_column_usage
WHERE table_schema = DATABASE()
  AND REFERENCED_TABLE_NAME IS NOT NULL
  AND TABLE_NAME IN ('orders','order_items','mpesa_payments','cart','wishlist','product_variants')
ORDER BY TABLE_NAME, CONSTRAINT_NAME;

-- ----------------------------------------------------------------------------
-- 5. Verify indexes are present
-- ----------------------------------------------------------------------------
SELECT
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    NON_UNIQUE AS is_non_unique,
    SEQ_IN_INDEX
FROM information_schema.statistics
WHERE table_schema = DATABASE()
  AND TABLE_NAME IN ('users','admins','products','product_variants','orders','order_items','mpesa_payments','cart','wishlist')
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- ----------------------------------------------------------------------------
-- 6. Verify existing records remain intact (counts only — no data exposed)
-- ----------------------------------------------------------------------------
SELECT 'users' AS table_name, COUNT(*) AS record_count FROM `users`
UNION ALL SELECT 'admins', COUNT(*) FROM `admins`
UNION ALL SELECT 'products', COUNT(*) FROM `products`
UNION ALL SELECT 'product_variants', COUNT(*) FROM `product_variants`
UNION ALL SELECT 'orders', COUNT(*) FROM `orders`
UNION ALL SELECT 'order_items', COUNT(*) FROM `order_items`
UNION ALL SELECT 'mpesa_payments', COUNT(*) FROM `mpesa_payments`
UNION ALL SELECT 'cart', COUNT(*) FROM `cart`
UNION ALL SELECT 'wishlist', COUNT(*) FROM `wishlist`
ORDER BY table_name;

-- ----------------------------------------------------------------------------
-- 7. Verify specific existing records are preserved (IDs unchanged)
-- ----------------------------------------------------------------------------
SELECT id, name, email, role FROM `users` ORDER BY id;
SELECT id, title, category, price FROM `products` ORDER BY id;
SELECT id, user_id, total_amount, status FROM `orders` ORDER BY id;
SELECT id, order_id, product_id, quantity, price_at_purchase, variant_id FROM `order_items` ORDER BY id;
SELECT id, order_id, status, checkout_request_id FROM `mpesa_payments` ORDER BY id;

-- ----------------------------------------------------------------------------
-- 8. Verify variant IDs and stock quantities exist
-- ----------------------------------------------------------------------------
SELECT
    pv.id AS variant_id,
    pv.product_id,
    pv.size,
    pv.color,
    pv.stock_quantity,
    pv.price,
    p.title AS product_title
FROM `product_variants` pv
JOIN `products` p ON p.id = pv.product_id
ORDER BY pv.id;

-- ----------------------------------------------------------------------------
-- 9. Verify order_items retain variant references and IDs
-- ----------------------------------------------------------------------------
SELECT
    oi.id AS order_item_id,
    oi.order_id,
    oi.product_id,
    oi.variant_id,
    oi.quantity,
    oi.price_at_purchase
FROM `order_items` oi
ORDER BY oi.id;

-- ----------------------------------------------------------------------------
-- 10. Verify no orphaned variant references in order_items
-- ----------------------------------------------------------------------------
SELECT oi.id AS orphaned_order_item_id
FROM `order_items` oi
LEFT JOIN `product_variants` pv ON pv.id = oi.variant_id
WHERE oi.variant_id IS NOT NULL AND pv.id IS NULL;
-- (Expect empty result set)

-- ============================================================================
-- END OF VERIFICATION QUERIES
-- ============================================================================