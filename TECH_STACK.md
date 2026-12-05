# TECH_STACK.md — Technology Stack & Rationale

## Frontend

| Technology | Version / Spec | Role |
| :--- | :--- | :--- |
| **Next.js** | 15.x (App Router) | Hybrid SSR/RSC storefront routing, SEO metadata, dynamic route handling |
| **React** | 19.x | Declarative UI composition and client interactive islands |
| **TypeScript** | 5.8.x (Strict) | End-to-end API contract safety across `Product`, `Order`, `Inquiry`, and `CartItem` |
| **Tailwind CSS** | 4.x (`@tailwindcss/postcss`) | Editorial layout grid, forest/gold/ivory tokens, zero-runtime utility styling |
| **Three.js & React Three Fiber** | `three` 0.175 / `@react-three/fiber` 9.x / `@react-three/drei` 10.x | Real-time physically-based glass refraction, liquid tinting, brushed-gold caps, procedural `<Environment>` lightformers, and dynamic `CanvasTexture` bottle plaques |
| **GSAP** | 3.12.x (`ScrollTrigger`) | Hero stagger reveal, scroll-coupled 3D bottle rotation, and subtle parallax frames |
| **Lucide React** | 0.511.x | Crisp architectural line iconography |

## Backend

| Technology | Version / Spec | Role |
| :--- | :--- | :--- |
| **Python** | 3.13.x | Backend runtime |
| **Django** | 6.0.x | ORM, migrations, management commands, admin models |
| **Django REST Framework** | 3.17.x | Typed serializers, view permissions, filtering & search APIs |
| **SimpleJWT** | 5.5.x | Stateless Bearer JWT authentication for customers and staff |
| **django-cors-headers** | 4.9.x | Scoped cross-origin policy for `http://localhost:3000` |
| **Razorpay Python SDK** | 2.0.x | Test-mode order creation and HMAC signature verification |

## Database

| Technology | Role |
| :--- | :--- |
| **PostgreSQL 15 / 18 (`psycopg[binary]`)** | Primary ACID relational database for catalog, row-locked inventory, orders, and inquiries |
| **SQLite (`db.sqlite3`)** | Automatic local developer fallback when `DB_PASSWORD` is left blank in `.env` |

