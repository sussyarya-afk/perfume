# NEXTORA PARFUMS — Flagship E-Commerce Storefront

A luxury full-stack digital flagship proposal for **Nextora Parfums** (`@nextoraparfums`), combining an interactive Three.js / React Three Fiber 3D perfume flacon experience, GSAP scroll choreography, Next.js App Router frontend, Django REST Framework API, PostgreSQL persistence (with zero-friction SQLite local fallback), and Razorpay test-mode checkout.

---

## Verified Brand Foundation

This project uses verified public information for **Nextora Parfums** (`@nextoraparfums`):
- **Showroom & Retail Footprint:** Nachiya Palace, Thondi, Tamil Nadu, India, with retail visibility in Ramanathapuram and pan-India courier delivery.
- **Core Product Formats:** 50ml Eau de Parfum / Extrait sprays, 10ml travel discovery vials, and concentrated 3ml, 6ml, and 12ml alcohol-free attars.
- **Services:** Individual orders, WhatsApp concierge ordering, wedding return gifts, custom event favours, corporate bulk gifting, and wholesale inquiries.
- **Brand Crest:** Original uploaded Nextora Parfums logo preserved untouched in `frontend/public/images/nextora-logo.jpg`.
- **Proposal Transparency:** Bespoke studio mockups (`frontend/public/images/products/*.jpg`) and extended catalog narratives are curated proposal placeholders awaiting final atelier sign-off. No fabricated customer testimonials or unverified claims are included.

---

## Project Layout

```
perfume/
├── frontend/                   # Next.js 15 + TypeScript + Tailwind v4 + Three.js + GSAP
│   ├── public/images/          # Preserved original logo & bespoke studio mockups
│   └── src/
│       ├── app/                # App Router pages (/, /shop, /products/[slug], /about, /cart, /checkout, /contact, /account, /admin)
│       ├── components/         # Three.js 3D flacon, Navbar, BagDrawer, ProductCard, Footer
│       ├── context/            # Cart, Wishlist & JWT Auth StoreContext
│       ├── lib/                # Typed REST client & WhatsApp/INR utilities
│       └── types/              # Shared TypeScript interfaces
├── backend/                    # Python + Django 6 + DRF + SimpleJWT + Razorpay
│   ├── config/                 # Django settings, URLs, WSGI/ASGI
│   └── apps/
│       ├── accounts/           # CustomerProfile, registration, JWT login, /me
│       ├── catalog/            # Collection, Product, ProductVariant, ScentNote, WishlistItem, seed_nextora
│       └── orders/             # Order, OrderItem, Inquiry, Razorpay test checkout, admin analytics
└── *.md                        # Architectural, database, API, design, and setup docs
```

---

## Quick Start

See [SETUP.md](./SETUP.md) for complete environment, PostgreSQL, and Razorpay test-mode instructions.

```bash
# 1. Start Django API (http://localhost:8000)
cd backend
python manage.py migrate
python manage.py seed_nextora
python manage.py runserver 8000

# 2. Start Next.js Storefront (http://localhost:3000)
cd frontend
npm install
npm run dev
```

