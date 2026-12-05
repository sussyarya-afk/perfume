# ARCHITECTURE.md — Nextora Parfums System Architecture

## 1. High-Level Topology

Nextora Parfums separates presentation, 3D rendering, business logic, and persistence into a decoupled two-tier architecture:

```
┌──────────────────────────────────────────────────────────────────────┐
│                        Next.js 15 Frontend                           │
│  App Router (RSC + Client Islands) · Tailwind v4 · Three.js / R3F   │
│  GSAP ScrollTrigger · StoreContext (Cart/Wishlist/JWT)              │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTPS / REST JSON (Bearer JWT)
┌───────────────────────────────▼──────────────────────────────────────┐
│                 Django 6 + Django REST Framework API                 │
│  apps.accounts  ·  apps.catalog  ·  apps.orders  ·  Razorpay SDK     │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ psycopg3 ORM
┌───────────────────────────────▼──────────────────────────────────────┐
│            PostgreSQL 15/18 (Primary) / SQLite (Dev Fallback)        │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend Architecture (`frontend/src`)

- **Server-Rendered Entry Points (`app/page.tsx`, `app/products/[slug]/page.tsx`)**: Fetch live catalog collections and fragrance details from the Django REST API on request (`force-dynamic`) so inventory and pricing changes in the Admin Dashboard reflect immediately.
- **Dynamic 3D Island (`components/three/PerfumeBottle3D.tsx`)**: Loaded via `next/dynamic` with `ssr: false` so Three.js WebGL initialization never blocks initial HTML/CSS paint.
- **State Persistence (`context/StoreContext.tsx`)**:
  - Cart items and guest wishlist IDs persist in `localStorage`.
  - Authenticated sessions store a short-lived JWT access token (`6h` lifetime) and synchronize wishlist items with `/api/wishlist/`.
- **GSAP Choreography (`components/home/HomeExperience.tsx`)**: Scoped via `gsap.context()` inside `useEffect`, registering `ScrollTrigger` and automatically disabling non-essential motion when `prefers-reduced-motion: reduce` is active.

---

## 3. Backend Architecture (`backend/apps`)

- **`apps.accounts`**: Extends Django's `auth.User` with `CustomerProfile` (`phone`, `city`, `state`, `pincode`, `address_line`). Issues JWT tokens via `djangorestframework-simplejwt`.
- **`apps.catalog`**: Normalizes `Collection` → `Product` → `ProductVariant` (50ml, 10ml, 3ml, 6ml, 12ml SKUs) and `ScentNote` (top, heart, base pyramid layers) plus `WishlistItem`. Includes idempotent `seed_nextora` command.
- **`apps.orders`**:
  - `CheckoutView` validates stock under `select_for_update()` row locks, calculates complimentary courier threshold (`>= ₹2,499`), creates a Razorpay test order when `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` are present (or a simulated test-mode token when blank), and persists immutable `OrderItem` snapshots.
  - `VerifyPaymentView` verifies HMAC-SHA256 signatures for Razorpay test keys (or test-mode signature token in local mode), transitions `Order.status` to `paid`, and atomically decrements `ProductVariant.stock_qty`.
  - `InquiryCreateView` persists wedding, corporate gifting, retail, and concierge inquiries for staff triage.

---

## 4. Security Boundaries

- Credentials (`DJANGO_SECRET_KEY`, `DB_PASSWORD`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) reside exclusively in `.env` files outside source control.
- Admin mutations (`/api/admin/*`) enforce DRF `IsAdminUser` (`user.is_staff`).
- Server-side checkout recomputes all totals from database `ProductVariant.price_inr` values—client-supplied prices are never trusted.

