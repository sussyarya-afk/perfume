# API_DOCUMENTATION.md — Nextora Parfums REST API

Base URL (Local): `http://localhost:8000/api`  
Authentication: `Authorization: Bearer <access_token>` (JWT from `/api/auth/login/`)

---

## Health

- **`GET /api/health/`** — Returns service status, active database engine (`postgresql` or `sqlite3`), Razorpay mode (`razorpay_test_keys` or `simulated_test_mode`), and configured Instagram handle.

---

## Catalog & Wishlist

- **`GET /api/collections/`** — Lists all fragrance houses sorted by `sort_order` with `product_count`.
- **`GET /api/products/`** — Lists active products with `variants` and `notes`.
  - Query params: `q` (search name, subtitle, notes, olfactory family), `collection` (slug), `category` (`perfume` | `attar` | `discovery` | `gifting`), `featured` (`true`), `note`, `sort` (`price_asc` | `price_desc` | `newest`).
- **`GET /api/products/<slug>/`** — Returns complete single-fragrance detail, olfactory pyramid, and stock variants.
- **`GET /api/wishlist/`** *(Auth required)* — Lists authenticated customer's saved fragrances.
- **`POST /api/wishlist/`** *(Auth required)* — Body: `{ "product_id": 1 }`.
- **`DELETE /api/wishlist/?product_id=1`** *(Auth required)* — Removes fragrance from wishlist.

---

## Authentication & Customer Account

- **`POST /api/auth/register/`** — Creates customer account + `CustomerProfile`; returns `{ access, refresh, user }`.
- **`POST /api/auth/login/`** — Body: `{ "email": "...", "password": "..." }`; returns `{ access, refresh, user }`.
- **`POST /api/auth/refresh/`** — Body: `{ "refresh": "..." }`; returns `{ access }`.
- **`GET / PATCH /api/auth/me/`** *(Auth required)* — Fetches or updates customer profile (`first_name`, `last_name`, `phone`, `city`, `state`, `pincode`, `address_line`).

---

## Checkout, Payments & Concierge Inquiries

- **`POST /api/orders/checkout/`**
  - Body: `{ customer_name, email, phone, shipping_address, city, state, pincode, notes, payment_method: "razorpay" | "whatsapp_concierge", items: [{ variant_id, quantity }] }`
  - Validates stock under DB row locks, calculates complimentary courier (`>= ₹2,499`), creates Razorpay test order (when keys set) or simulated test token, and returns `{ order, razorpay }`.
- **`POST /api/orders/verify-payment/`**
  - Body: `{ order_number, razorpay_order_id, razorpay_payment_id, razorpay_signature }`
  - Verifies Razorpay HMAC signature (when keys set), sets `Order.status = "paid"`, and atomically decrements variant stock.
- **`GET /api/orders/my/`** *(Auth required)* — Returns authenticated customer's order history.
- **`POST /api/inquiries/`** — Persists contact, wedding return gift, corporate bulk, or retail inquiry.

---

## Atelier Admin Endpoints (`IsAdminUser` required)

- **`GET /api/admin/analytics/`** — Paid revenue, total/pending orders, active products, low-stock count, open inquiries.
- **`GET / POST /api/admin/products/`** — List all products or create a new fragrance with its default variant.
- **`PATCH / DELETE /api/admin/products/<id>/`** — Update product metadata or soft-archive (`is_active=false`).
- **`PATCH /api/admin/variants/<id>/`** — Adjust variant `stock_qty` or `price_inr`.
- **`GET /api/admin/orders/`**, **`PATCH /api/admin/orders/<id>/`** — View all orders and update fulfillment status.
- **`GET /api/admin/inquiries/`**, **`PATCH /api/admin/inquiries/<id>/`** — View and triage gifting/contact inquiries.

