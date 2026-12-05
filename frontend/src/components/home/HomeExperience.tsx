"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { LiquidGlass } from "@/components/ui/liquid-glass-button";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Compass,
  Droplets,
  Gift,
  Instagram,
  Layers,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import ProductCard from "@/components/catalog/ProductCard";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  buildWhatsAppUrl,
  formatInr,
} from "@/lib/whatsapp";
import type { Collection, Product } from "@/types/perfume";

const PerfumeBottle3D = dynamic(
  () => import("@/components/three/PerfumeBottle3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-64 w-44 animate-pulse border border-[#FFB800]/25 bg-[#022621]/60" />
      </div>
    ),
  }
);

interface HomeExperienceProps {
  products: Product[];
  collections: Collection[];
}

const SCENT_FAMILIES = [
  {
    key: "top",
    title: "Top Accords",
    range: "First 20 Minutes",
    description:
      "Bright Kashmiri saffron, crushed Idukki green cardamom, orchard pear, and sea-salt bergamot opening the sillage.",
    notes: ["Kashmiri Saffron", "Green Cardamom", "Orchard Pear", "Bergamot & Sea Salt"],
  },
  {
    key: "heart",
    title: "Heart Architecture",
    range: "Hours 1 – 6",
    description:
      "Velvet Damask rose, Madurai sambac jasmine, osmanthus blossom, and burnt toffee-amber warming into skin chemistry.",
    notes: ["Damask Rose", "Madurai Sambac Jasmine", "Osmanthus Blossom", "Burnt Toffee Accord"],
  },
  {
    key: "base",
    title: "Resinous Drydown",
    range: "Hours 6 – 18+",
    description:
      "Aged Assam agarwood, Mysore sandalwood, labdanum resin, and Haitian vetiver anchoring long-lasting trail.",
    notes: ["Aged Agarwood", "Mysore Sandalwood", "Ambergris Accord", "Haitian Vetiver"],
  },
] as const;

export default function HomeExperience({
  products,
  collections,
}: HomeExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroBottleSectionRef = useRef<HTMLElement>(null);
  const [heroScroll, setHeroScroll] = useState(0);
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [activeCollectionSlug, setActiveCollectionSlug] = useState<string>("all");
  const [activeLayer, setActiveLayer] = useState<"top" | "heart" | "base">("base");

  const featuredProducts = useMemo(
    () => products.filter((p) => p.is_featured).slice(0, 4),
    [products]
  );

  const heroProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);
  const activeHeroProduct = heroProducts[activeHeroIdx] ?? heroProducts[0];

  const filteredCollectionProducts = useMemo(() => {
    if (activeCollectionSlug === "all") return products.slice(0, 6);
    return products.filter((p) => p.collection_slug === activeCollectionSlug);
  }, [products, activeCollectionSlug]);

  const activeLayerMeta = useMemo(
    () => SCENT_FAMILIES.find((s) => s.key === activeLayer) ?? SCENT_FAMILIES[2],
    [activeLayer]
  );

  const layerMatchingProducts = useMemo(
    () =>
      products
        .filter((p) => p.notes.some((n) => n.layer === activeLayer))
        .slice(0, 3),
    [products, activeLayer]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
      });

      if (heroBottleSectionRef.current) {
        ScrollTrigger.create({
          trigger: heroBottleSectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => setHeroScroll(self.progress),
        });
      }

      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((el) => {
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>(".parallax-frame").forEach((frame) => {
        gsap.to(frame, {
          yPercent: -8,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const conciergeHref = buildWhatsAppUrl(
    "Hello Nextora Parfums! I am exploring your flagship fragrance catalog and would love a recommendation."
  );

  return (
    <div ref={rootRef} className="overflow-x-hidden">
      {/* 1. FULL-SCREEN CINEMATIC 3D HERO */}
      <section
        ref={heroBottleSectionRef}
        className="relative min-h-[92vh] border-b border-[#FFB800]/25 bg-[#033C34] text-[#F6F2E9]"
      >
        <div className="editorial-grid-lines pointer-events-none absolute inset-0" />

        <div className="relative mx-auto grid min-h-[92vh] max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-10">
          {/* Editorial Copy Column */}
          <div className="z-10 lg:col-span-6">
            <div className="hero-stagger inline-flex items-center gap-2.5 border border-[#FFB800]/40 bg-[#022621]/90 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
              <Sparkles className="h-3.5 w-3.5" />
              Nextora Parfums · Flagship Atelier
            </div>

            <h1 className="hero-stagger mt-7 font-serif-display text-5xl leading-[0.98] font-normal tracking-tight text-[#F6F2E9] sm:text-6xl lg:text-7xl">
              Sculpted in{" "}
              <span className="italic text-[#FFB800]">Oud, Amber</span> &amp;
              Coastal Silence.
            </h1>

            <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-[#F6F2E9]/80 sm:text-lg">
              We sell 50 ml perfume sprays, 10 ml samples, and alcohol-free
              attar oils. We’re based in Thondi and Ramanathapuram and ship
              across India.
            </p>

            {/* Interactive 3D Flacon Switcher */}
            {heroProducts.length > 0 && (
              <div className="hero-stagger mt-8 border border-[#FFB800]/25 bg-[#022621]/80 p-4">
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#FFB800]">
                  Inspect Live 3D Flacon (Move pointer to tilt)
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {heroProducts.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveHeroIdx(idx)}
                      className={`border px-3 py-1.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                        idx === activeHeroIdx
                          ? "border-[#FFB800] bg-[#FFB800] font-semibold text-[#0A0D0C]"
                          : "border-[#F6F2E9]/20 text-[#F6F2E9]/80 hover:border-[#FFB800]/60"
                      }`}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="glass-button glass-button--gold inline-flex items-center gap-2.5 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.22em]"
              >
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/scent-finder"
                className="smooth-button group text-[#F6F2E9] hover:text-[#FFB800] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFB800]"
              >
                <LiquidGlass
                  radius={8}
                  scale={10}
                  bevelDepth={5}
                  aberration={0}
                  tint={0.06}
                  className="border border-[#F6F2E9]/35 transition-colors group-hover:border-[#FFB800] [@media(prefers-reduced-transparency:reduce)]:bg-[#19221F]"
                  contentClassName="flex items-center gap-2 px-7 py-3.5 text-xs uppercase tracking-[0.22em]"
                >
                  Find your scent <Compass aria-hidden="true" className="h-4 w-4" />
                </LiquidGlass>
              </Link>
              {activeHeroProduct && (
                <Link
                  href={`/products/${activeHeroProduct.slug}`}
                  className="smooth-button inline-flex items-center gap-2.5 border border-[#F6F2E9]/35 px-7 py-3.5 text-xs uppercase tracking-[0.22em] text-[#F6F2E9] hover:border-[#FFB800] hover:text-[#FFB800]"
                >
                  Inspect {activeHeroProduct.name}
                </Link>
              )}
            </div>
          </div>

          {/* Interactive Three.js Stage */}
          <div className="relative h-[440px] sm:h-[520px] lg:col-span-6 lg:h-[640px]">
            <div className="pointer-events-none absolute inset-6 border border-[#FFB800]/20" />
            <div className="pointer-events-none absolute top-9 right-9 z-10 text-right">
              <p className="font-mono-code text-[11px] uppercase tracking-[0.2em] text-[#FFB800]">
                {activeHeroProduct?.batch_code || "NXT-OUD-01"}
              </p>
              <p className="mt-1 text-xs text-[#F6F2E9]/70">
                {activeHeroProduct?.concentration || "Extrait de Parfum"}
              </p>
            </div>

            {activeHeroProduct && (
              <PerfumeBottle3D
                title={activeHeroProduct.name}
                subtitle={activeHeroProduct.olfactory_family}
                volumeLabel={
                  activeHeroProduct.variants[0]?.volume_label || "50ML SPRAY"
                }
                liquidColor={activeHeroProduct.liquid_color}
                capFinish={activeHeroProduct.cap_finish}
                bottleStyle={activeHeroProduct.bottle_style}
                scrollProgress={heroScroll}
              />
            )}

            {activeHeroProduct && (
              <div className="pointer-events-none absolute bottom-9 left-9 z-10 border-l-2 border-[#FFB800] pl-3">
                <p className="font-serif-display text-2xl text-[#F6F2E9]">
                  {activeHeroProduct.name}
                </p>
                <p className="font-mono-code mt-0.5 text-xs text-[#FFB800]">
                  From {formatInr(activeHeroProduct.min_price_inr)}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. VERIFIED FORMAT ARCHITECTURE STRIP */}
      <section className="border-b border-[#033C34]/15 bg-[#FAF8F3]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#033C34]/12 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {[
            {
              icon: Sparkles,
              code: "50 ML",
              title: "Signature Spray Flacons",
              desc: "Long-lasting Eau de Parfum & Extrait concentrations crafted for skin and fabric.",
            },
            {
              icon: Compass,
              code: "10 ML",
              title: "Travel Discovery Vials",
              desc: "Pocket-sized atomizers to sample iconic oud, floral, and spiced accords before committing.",
            },
            {
              icon: Droplets,
              code: "3 / 6 / 12 ML",
              title: "Traditional Pure Attars",
              desc: "Alcohol-free concentrated oils calibrated for intimate ritual wear and layering.",
            },
            {
              icon: Gift,
              code: "BESPOKE",
              title: "Wedding & Corporate Gifting",
              desc: "Custom return gifts, event favours, and wholesale editions dispatched across India.",
            },
          ].map((item) => (
            <div key={item.code} className="p-7">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs font-semibold tracking-[0.2em] text-[#FFB800] bg-[#033C34] px-2.5 py-1">
                  {item.code}
                </span>
                <item.icon className="h-4 w-4 text-[#033C34]" />
              </div>
              <h2 className="mt-4 font-serif-display text-2xl text-[#033C34]">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5C6D68]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED FRAGRANCES */}
      <section className="reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#033C34]/15 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#5C6D68]">
              Curated Flagship Editions
            </p>
            <h2 className="mt-2 font-serif-display text-4xl text-[#033C34] sm:text-5xl">
              Featured Fragrances
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 border-b border-[#033C34] pb-1 text-xs uppercase tracking-[0.22em] text-[#033C34] hover:text-[#FFB800]"
          >
            View Complete Catalog
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. INTERACTIVE FRAGRANCE COLLECTION EXPLORER */}
      <section className="reveal-section border-y border-[#FFB800]/20 bg-[#022621] py-20 text-[#F6F2E9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#FFB800]">
                The Collection Matrix
              </p>
              <h2 className="mt-2 font-serif-display text-4xl sm:text-5xl">
                Explore by Olfactory House
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCollectionSlug("all")}
                className={`border px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors ${
                  activeCollectionSlug === "all"
                    ? "border-[#FFB800] bg-[#FFB800] font-semibold text-[#0A0D0C]"
                    : "border-[#F6F2E9]/25 text-[#F6F2E9]/80 hover:border-[#FFB800]"
                }`}
              >
                All Creations
              </button>
              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setActiveCollectionSlug(col.slug)}
                  className={`border px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors ${
                    activeCollectionSlug === col.slug
                      ? "border-[#FFB800] bg-[#FFB800] font-semibold text-[#0A0D0C]"
                      : "border-[#F6F2E9]/25 text-[#F6F2E9]/80 hover:border-[#FFB800]"
                  }`}
                >
                  {col.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCollectionProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between border border-[#FFB800]/20 bg-[#033C34] p-6 transition-colors hover:border-[#FFB800]"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-[#FFB800]">
                        {product.collection_name}
                      </p>
                      <h3 className="mt-1.5 font-serif-display text-2xl text-[#F6F2E9]">
                        {product.name}
                      </h3>
                    </div>
                    <span className="font-mono-code text-xs text-[#FFB800]">
                      {formatInr(product.min_price_inr)}+
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#F6F2E9]/75">
                    {product.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {product.notes.slice(0, 4).map((note) => (
                      <span
                        key={note.id}
                        className="border border-[#F6F2E9]/20 px-2 py-0.5 text-[11px] text-[#F6F2E9]/85"
                      >
                        {note.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#FFB800]/15 pt-4">
                  <span className="font-mono-code text-[11px] text-[#F6F2E9]/65">
                    {product.variants.map((v) => v.volume_label).join(" · ")}
                  </span>
                  <Link
                    href={`/products/${product.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#FFB800] hover:underline"
                  >
                    Inspect
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FRAGRANCE NOTES & SCENT PROFILES */}
      <section className="reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#5C6D68]">
              <Layers className="h-3.5 w-3.5 text-[#033C34]" />
              Olfactory Architecture
            </div>
            <h2 className="mt-3 font-serif-display text-4xl text-[#033C34] sm:text-5xl">
              Fragrance Notes &amp; Skin Evolution
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5C6D68]">
              Every Nextora composition unfolds in three deliberate chapters—from
              crisp spice and fruit openings to warm Indian floral hearts and
              resinous oud drydowns engineered for humid coastal and evening wear.
            </p>

            <div className="mt-8 space-y-3">
              {SCENT_FAMILIES.map((layer) => {
                const selected = layer.key === activeLayer;
                return (
                  <button
                    key={layer.key}
                    type="button"
                    onClick={() => setActiveLayer(layer.key)}
                    className={`w-full border p-5 text-left transition-colors ${
                      selected
                        ? "border-[#033C34] bg-[#033C34] text-[#F6F2E9]"
                        : "border-[#033C34]/20 bg-[#FAF8F3] text-[#033C34] hover:border-[#033C34]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif-display text-2xl">
                        {layer.title}
                      </span>
                      <span
                        className={`font-mono-code text-[11px] uppercase ${
                          selected ? "text-[#FFB800]" : "text-[#5C6D68]"
                        }`}
                      >
                        {layer.range}
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        selected ? "text-[#F6F2E9]/80" : "text-[#5C6D68]"
                      }`}
                    >
                      {layer.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[#033C34]/20 bg-[#FAF8F3] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#033C34]/12 pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[#5C6D68]">
                    Active Layer Profile
                  </p>
                  <h3 className="font-serif-display text-3xl text-[#033C34]">
                    {activeLayerMeta.title}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeLayerMeta.notes.map((n) => (
                    <span
                      key={n}
                      className="border border-[#033C34]/20 bg-[#F6F2E9] px-2.5 py-1 text-[11px] text-[#033C34]"
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-6">
                {layerMatchingProducts.map((prod) => {
                  const layerNotes = prod.notes.filter((n) => n.layer === activeLayer);
                  return (
                    <div
                      key={prod.id}
                      className="border border-[#033C34]/12 bg-[#F6F2E9] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link
                          href={`/products/${prod.slug}`}
                          className="font-serif-display text-2xl text-[#033C34] hover:underline"
                        >
                          {prod.name}
                        </Link>
                        <span className="font-mono-code text-xs text-[#5C6D68]">
                          Longevity: {prod.longevity_hours}
                        </span>
                      </div>

                      <div className="mt-4 space-y-3">
                        {layerNotes.map((note) => (
                          <div key={note.id}>
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-[#033C34]">
                                {note.name}
                                {note.origin ? (
                                  <span className="ml-2 text-[#5C6D68]">
                                    ({note.origin})
                                  </span>
                                ) : null}
                              </span>
                              <span className="font-mono-code text-[#033C34]">
                                {note.intensity}%
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full bg-[#033C34]/12">
                              <div
                                className="h-full bg-[#FFB800]"
                                style={{ width: `${note.intensity}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BRAND STORY & ORIGINAL CREST */}
      <section className="reveal-section border-y border-[#033C34]/15 bg-[#033C34] py-20 text-[#F6F2E9]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="parallax-frame relative border border-[#FFB800]/50 bg-[#FFB800] p-6">
              <img
                src="/images/nextora-logo.jpg"
                alt="Nextora Parfums Official Brand Emblem"
                className="mx-auto aspect-square w-full max-w-sm object-contain"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#FFB800]">
              The Maison · Thondi &amp; Ramanathapuram
            </p>
            <h2 className="mt-3 font-serif-display text-4xl leading-tight sm:text-5xl">
              Crafted for Presence, Bottled for Everyday Ritual.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#F6F2E9]/82">
              Rooted in Thondi (Nachiya Palace) with retail presence across
              Ramanathapuram, Nextora Parfums bridges rich Middle Eastern oud
              traditions and contemporary luxury profiles with accessible Indian
              atelier formats: 50ml sprays, 10ml travel discovery vials, and
              3ml/6ml/12ml pure attar oils.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#F6F2E9]/72">
              Beyond individual bottles, Nextora Parfums serves weddings,
              celebration return gifts, corporate gifting, and wholesale
              inquiries with pan-India delivery.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#FFB800]/20 pt-6 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB800]" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#FFB800]">
                    Showroom Location
                  </p>
                  <p className="mt-1 text-sm text-[#F6F2E9]/85">
                    Nachiya Palace, Thondi &amp; Ramanathapuram, Tamil Nadu
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Gift className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB800]" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#FFB800]">
                    Bespoke Gifting
                  </p>
                  <p className="mt-1 text-sm text-[#F6F2E9]/85">
                    Wedding return favours &amp; custom corporate coffrets
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="glass-button glass-button--gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em]"
              >
                Read Our Story
              </Link>
              <Link
                href="/contact"
                className="border border-[#F6F2E9]/35 px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#F6F2E9] hover:border-[#FFB800] hover:text-[#FFB800]"
              >
                Inquire for Gifting
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INSTAGRAM @NEXTORAPARFUMS & CONCIERGE SHOWCASE */}
      <section className="reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#5C6D68]">
              Digital Journal · {INSTAGRAM_HANDLE}
            </p>
            <h2 className="mt-2 font-serif-display text-4xl text-[#033C34] sm:text-5xl">
              From the Nextora Atelier
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-button glass-button--forest inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.2em]"
            >
              <Instagram className="h-4 w-4" />
              Follow {INSTAGRAM_HANDLE}
            </a>
            <a
              href={conciergeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#033C34] px-5 py-3 text-xs uppercase tracking-[0.2em] text-[#033C34] hover:bg-[#033C34]/5"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Order Desk
            </a>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              img: "/images/products/oud-sovereign.jpg",
              caption: "50ml Signature Extrait Flacons — Studio Concept",
            },
            {
              img: "/images/products/discovery-vials.jpg",
              caption: "10ml Travel Discovery Vials — Pocket Collection",
            },
            {
              img: "/images/products/royal-attars.jpg",
              caption: "3ml / 6ml / 12ml Traditional Pure Attar Editions",
            },
            {
              img: "/images/products/spiced-amber.jpg",
              caption: "Nocturnal Cardamom & Warm Amber Studies",
            },
          ].map((tile) => (
            <a
              key={tile.caption}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden border border-[#033C34]/15 bg-[#033C34]"
            >
              <img
                src={tile.img}
                alt={tile.caption}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-[#022621]/90 p-3.5 text-xs text-[#F6F2E9] opacity-95">
                <span className="block font-mono-code text-[10px] uppercase tracking-[0.2em] text-[#FFB800]">
                  {INSTAGRAM_HANDLE}
                </span>
                <span className="mt-1 block">{tile.caption}</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

