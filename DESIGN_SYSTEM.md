# DESIGN_SYSTEM.md — Nextora Parfums Visual & Editorial System

## 1. Design Ethos

The interface draws disciplined structural inspiration from haute-parfumerie houses (Dior Privé, Tom Ford Private Blend, Chanel Les Exclusifs, Aesop) without copying any brand's layout or mark:
- Sharp architectural edges (`0px` card border-radius) paired with `1px` gold and emerald hairlines.
- High-contrast alternating grounds: deep nocturnal forest green (`#033C34`) stages alternating with warm alabaster/ivory (`#F6F2E9`, `#FAF8F3`) reading rooms.
- Zero gratuitous glassmorphism, zero neon gradients, and zero generic rounded SaaS cards.
- **Logo Integrity:** The original Nextora Parfums emblem (`nextora-logo.jpg` featuring the deep forest green geometric `N` + 4-point star on golden yellow `#FFB800`) is displayed unedited in the navbar, brand story, about page, and footer.

---

## 2. Color Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--nx-forest` | `#033C34` | Primary architectural ground, hero backdrop, primary CTA fill, primary serif ink on ivory |
| `--nx-forest-deep` | `#022621` | Announcement bar, secondary dark surfaces, footer |
| `--nx-gold` | `#FFB800` | Metallic hardware highlights, active borders, progress meters, focus rings, crest ground |
| `--nx-black` | `#0A0D0C` | High-contrast ink on `#FFB800` buttons, modal scrims |
| `--nx-ivory` | `#F6F2E9` | Primary page canvas & light ink on forest green |
| `--nx-alabaster` | `#FAF8F3` | Elevated surface cards, forms, checkout summary panels |
| `--nx-slate` | `#5C6D68` | Muted olfactory metadata, labels, secondary captions |

---

## 3. Typography Hierarchy

- **Display Serif (`Cormorant Garamond`):** `400/500/600` normal & italic for editorial headings (`H1`–`H3`), fragrance names, and story quotes.
- **Architectural Sans (`Plus Jakarta Sans`):** Tracked uppercase micro-labels (`0.18em`–`0.28em`), navigation, body copy, and forms.
- **Tabular Monospace (`JetBrains Mono`):** Batch codes (`NXT-OUD-01`), ML denominations (`50ML`, `10ML`, `3/6/12ML`), SKUs, order IDs, and INR pricing.

---

## 4. Motion & Accessibility Rules

- All GSAP ScrollTrigger effects and 3D `Float` / `Sparkles` animations respect `window.matchMedia("(prefers-reduced-motion: reduce)")`.
- Three.js Canvas DPR is clamped to `[1, 1.75]` for smooth frame pacing on mobile GPUs.
- Interactive controls use explicit `aria-label` attributes, semantic `<button>` / `<nav>` / `<aside>` roles, and WCAG AA contrast ratios (`#F6F2E9` on `#033C34` and `#0A0D0C` on `#FFB800`).

