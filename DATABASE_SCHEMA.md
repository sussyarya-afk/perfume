# DATABASE_SCHEMA.md — Nextora Parfums Relational Schema

Designed for **PostgreSQL 15/18** (with full ORM compatibility for local SQLite fallback when `DB_PASSWORD` is omitted).

---

## Entity-Relationship Overview

```
auth_user 1──1 accounts_customerprofile
auth_user 1──* catalog_wishlistitem *──1 catalog_product
auth_user 1──* orders_order (nullable for guest checkout)

catalog_collection 1──* catalog_product
catalog_product    1──* catalog_productvariant
catalog_product    1──* catalog_scentnote

orders_order       1──* orders_orderitem *──1 catalog_productvariant (SET_NULL)
orders_inquiry     (standalone concierge & bulk gifting table)
```

---

## Table Specifications

### 1. `accounts_customerprofile`
- `id` (PK)
- `user_id` (OneToOne -> `auth_user.id`, CASCADE)
- `phone` (`varchar(24)`), `city` (`varchar(120)`), `state` (`varchar(120)`), `pincode` (`varchar(12)`), `address_line` (`text`)
- `created_at`, `updated_at` (`timestamptz`)

### 2. `catalog_collection`
- `id` (PK), `slug` (`slug`, unique), `name` (`varchar(120)`), `tagline` (`varchar(220)`), `description` (`text`), `sort_order` (`int`)

### 3. `catalog_product`
- `id` (PK), `collection_id` (FK -> `catalog_collection.id`, PROTECT)
- `slug` (`slug`, unique), `name` (`varchar(160)`), `subtitle` (`varchar(220)`)
- `category` (`perfume` | `attar` | `discovery` | `gifting`)
- `concentration` (`varchar(80)`), `olfactory_family` (`varchar(120)`), `description` (`text`), `editorial_story` (`text`)
- `longevity_hours` (`varchar(40)`), `sillage` (`varchar(40)`), `batch_code` (`varchar(40)`)
- `is_featured` (`bool`), `is_active` (`bool`)
- `image_url` (`varchar(280)`), `liquid_color` (`varchar(20)`), `cap_finish` (`varchar(20)`), `bottle_style` (`prism` | `monolith` | `attar` | `discovery`)

### 4. `catalog_productvariant`
- `id` (PK), `product_id` (FK -> `catalog_product.id`, CASCADE)
- `volume_ml` (`int`), `volume_label` (`varchar(40)`), `format_type` (`varchar(60)`)
- `price_inr` (`int`), `stock_qty` (`int`), `sku` (`varchar(64)`, unique)

### 5. `catalog_scentnote`
- `id` (PK), `product_id` (FK -> `catalog_product.id`, CASCADE)
- `layer` (`top` | `heart` | `base`), `name` (`varchar(100)`), `origin` (`varchar(120)`), `intensity` (`int` 1–100)

### 6. `catalog_wishlistitem`
- `id` (PK), `user_id` (FK -> `auth_user.id`), `product_id` (FK -> `catalog_product.id`)
- Unique constraint on `(user_id, product_id)`

### 7. `orders_order` & `orders_orderitem`
- `orders_order`: `order_number` (`NXT-XXXXXXXX`, unique), `user_id` (nullable FK), shipping fields (`customer_name`, `email`, `phone`, `shipping_address`, `city`, `state`, `pincode`), `status` (`pending` | `paid` | `processing` | `shipped` | `delivered` | `cancelled`), `payment_method` (`razorpay` | `whatsapp_concierge`), `payment_mode` (`razorpay_test_keys` | `simulated_test_mode` | `whatsapp_concierge`), `subtotal_inr`, `shipping_inr`, `total_inr`, `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`.
- `orders_orderitem`: immutable price & SKU snapshot (`product_name`, `volume_label`, `sku`, `unit_price_inr`, `quantity`).

### 8. `orders_inquiry`
- `id` (PK), `name`, `email`, `phone`, `inquiry_type` (`concierge` | `wedding_gifting` | `corporate_bulk` | `retail`), `quantity_estimate`, `message`, `status` (`new` | `in_review` | `responded`), `created_at`.

