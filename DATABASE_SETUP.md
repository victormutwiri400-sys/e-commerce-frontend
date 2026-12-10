# Database Setup — Electronics Store Migration

This document explains the database changes required to convert the existing
e-commerce application into an electronics store. The migration is **database
only** — no frontend or backend code changes are included here.

---

## 1. What Changes Are Needed

| Area | Change | Reason |
|------|--------|--------|
| `products.category` | ENUM changed from `('books','apparel')` to `('TVs','Laptops','Flash Drives','AirPods')` | Store is converting to electronics; the backend will validate against these four categories |
| Existing products | No automatic re-mapping of `category` values | Existing `'books'`/`'apparel'` rows may have invalid category values after ENUM change — must be updated manually |
| `order_items` | Add `variant_id INT(11) DEFAULT NULL` column | Backend inserts/selects `order_items.variant_id`, but the original SQL dump did not define it |
| `order_items` | Add index + foreign key on `variant_id` → `product_variants(id)` | Ensures referential integrity and query performance |
| `admins` table | Create new table (`id, username, name, email, password, phone, role`) | Backend sign-in and admin creation query this table; it was missing from the dump |
| `cart` table | Create new table (`id, user_id, product_id, variant_id, quantity`) | Backend cart endpoints query this table; it was missing from the dump |
| `wishlist` table | Create new table (`id, user_id, product_id`) with unique `(user_id, product_id)` | Backend wishlist endpoints query this table; it was missing from the dump |

## 2. Why Each Change Is Needed

### products.category ENUM update
The Flask backend (`commerce.py`) validates product categories on create and update.
The current validation allows only `"books"` or `"apparel"`. For an electronics store,
the valid categories must be `TVs`, `Laptops`, `Flash Drives`, and `AirPods`. The
database ENUM must match so that inserts/updates succeed.

### Existing product categories — no automatic conversion

Existing products in the dump have categories `'books'` (Holy Bible) and `'apparel'`
(T-shirts). The migration does **not** automatically convert these to `'TVs'` or any
other category. After the ENUM change, those rows may have category values that are
no longer valid in the new ENUM. You must review each existing product and assign
the correct electronics category manually (TVs, Laptops, Flash Drives, or AirPods).

### order_items.variant_id
The backend's order creation flow inserts `variant_id` into `order_items` and the
order-payload query joins on it. The original dump's `order_items` table lacks this
column, which would cause backend errors. Adding it as `NULL` default preserves
existing order items (they get `NULL` variant_id) while allowing new orders to
record the selected variant.

### admins table
The backend sign-in flow checks `admins` after failing to find a user in `users`.
The `createAdmin` endpoint inserts into `admins`. The `/api/me` endpoint selects
from `admins` when the session role is `"admin"`. This table was absent from the
dump and must be created.

### cart table
The backend `/api/cart` GET/POST/DELETE endpoints all query the `cart` table with
columns `id, user_id, product_id, variant_id, quantity`. This table was absent
from the dump and must be created.

### wishlist table
The backend `/api/wishlist` endpoints query the `wishlist` table with columns
`id, user_id, product_id`. A unique constraint on `(user_id, product_id)` prevents
duplicate wishlist entries. This table was absent from the dump and must be created.

## 3. How to Back Up the Database (AlwaysData / phpMyAdmin)

Before running any migration, **back up your existing database**:

### Option A: phpMyAdmin (AlwaysData control panel)
1. Log in to your AlwaysData account.
2. Open **phpMyAdmin** from the control panel.
3. Select the `e-commerce` database from the left sidebar.
4. Click the **Export** tab.
5. Choose **Export method: Quick** and **Format: SQL**.
6. Click **Go** and save the `.sql` file locally.

### Option B: AlwaysData backup tool
1. In the AlwaysData control panel, go to **Backups**.
2. Create a new backup of your database.
3. Download the backup file to your local machine.

### Option C: mysqldump (command line)
```bash
mysqldump -h mysql-victordesigner.alwaysdata.net -u victordesigner -p e-commerce > e-commerce_backup_$(date +%Y%m%d).sql
```

**Store the backup file safely.** You can restore it if anything goes wrong.

## 4. How to Review and Execute the Migration Manually

### Step 1: Review the migration file
Open `electronics_migration.sql` in a text editor. Verify that:
- No `DROP TABLE`, `TRUNCATE`, or `DELETE` statements are present.
- No database passwords or secrets are included.
- All `CREATE TABLE IF NOT EXISTS` and conditional `ALTER TABLE` statements are safe.

### Step 2: Connect to your AlwaysData database
Use phpMyAdmin or a MySQL client (e.g., MySQL Workbench, HeidiSQL, or the `mysql`
command-line tool) to connect to:
- **Host:** `mysql-victordesigner.alwaysdata.net`
- **Database:** `e-commerce` (or your configured database name)
- **User:** your AlwaysData database user

### Step 3: Execute the migration
In phpMyAdmin:
1. Select the `e-commerce` database.
2. Click the **SQL** tab.
3. Paste the entire contents of `electronics_migration.sql`.
4. Click **Go** to execute.

Or via command line:
```bash
mysql -h mysql-victordesigner.alwaysdata.net -u victordesigner -p e-commerce < electronics_migration.sql
```

### Step 4: Review output messages
The migration uses conditional logic and may emit informational messages such as:
- `"order_items.variant_id already exists"`
- `"idx_order_items_variant_id already exists"`
- `"fk_order_items_variant already exists"`

These are expected if the objects already exist and are not errors.

## 5. How to Run the Verification Queries

After executing the migration, run `database_verification.sql` to confirm everything
is correct:

In phpMyAdmin:
1. Select the `e-commerce` database.
2. Click the **SQL** tab.
3. Paste the contents of `database_verification.sql`.
4. Click **Go** to execute.

Or via command line:
```bash
mysql -h mysql-victordesigner.alwaysdata.net -u victordesigner -p e-commerce < database_verification.sql
```

### What to check in the results
1. **All 9 tables listed:** users, admins, products, product_variants, orders, order_items, mpesa_payments, cart, wishlist
2. **All required columns present** for each table
3. **Product categories** show only: TVs, Laptops, Flash Drives, AirPods
4. **Foreign keys** listed for orders, order_items, mpesa_payments, cart, wishlist, product_variants
5. **Indexes** present on key columns
6. **Record counts** match your expectations (no data loss)
7. **Existing records** still have their original IDs

## 6. Changes Requiring Manual Intervention

### a) Re-categorize existing products

The migration does **not** automatically convert existing products. Products with
categories `'books'` or `'apparel'` may now have invalid category values under the
new ENUM. Review these products in your admin panel and assign the correct
electronics category (TVs, Laptops, Flash Drives, or AirPods) to each one.

### b) Backend category validation
The Flask backend (`commerce.py`) currently validates categories against
`("books", "apparel")` at lines 351-355 and 432-433. After running this migration,
you must update the backend to validate against `("TVs", "Laptops", "Flash Drives", "AirPods")`.
This is a backend code change outside the scope of this database-only migration.

### c) Create a superadmin account
The `admins` table is created empty. The backend's `createAdmin` endpoint requires
an existing superadmin to create new admins. You may need to insert an initial
superadmin record directly:

```sql
INSERT INTO admins (username, name, email, password, phone, role)
VALUES ('superadmin', 'Super Admin', 'admin@example.com', '<hashed_password>', NULL, 'superadmin');
```

The password must be hashed with the same scheme the backend uses
(werkzeug `generate_password_hash`, e.g., scrypt).

### d) Existing order_items have NULL variant_id
Historical order items will have `variant_id = NULL`. This is acceptable for
backward compatibility, but those orders will not show variant details (color/size)
in the order payload.

## 7. Safety Summary

- No tables are dropped
- No data is truncated or deleted
- No existing IDs are reset
- No user accounts or payment records are deleted
- No database passwords or secrets in generated files
- All schema changes are conditional (check before alter/create)
- Existing product categories are NOT auto-converted — manual review required
- Backend code changes (category validation) are required but not included here

## 8. Files Generated

| File | Purpose |
|------|---------|
| `electronics_migration.sql` | Database migration — run this against your database |
| `database_verification.sql` | Verification queries — run this after migration |
| `DATABASE_SETUP.md` | This documentation file |

**Wait for approval before executing the migration against your live production database.**