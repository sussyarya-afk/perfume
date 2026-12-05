"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  Clock,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Wind,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl, formatInr } from "@/lib/whatsapp";
import type { Product } from "@/types/perfume";

const PerfumeBottle3D = dynamic(
  () => import("@/components/three/PerfumeBottle3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#022621]">
        <span className="font-mono-code text-xs uppercase tracking-[0.2em] text-[#FFB800]">
          Initializing 3D Studio...
        </span>
      </div>
    ),
  }
);

export default function ProductDetailView({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [variantIdx, setVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<"3d" | "photo">("3d");

  const activeVariant = product.variants[variantIdx] ?? product.variants[0];
  const wishlisted = isWishlisted(product.id);

  const notesByLayer = useMemo(() => {
    return {
      top: product.notes.filter((n) => n.layer === "top"),
      heart: product.notes.filter((n) => n.layer === "heart"),
      base: product.notes.filter((n) => n.layer === "base"),
    };
  }, [product.notes]);

  const whatsappInquiry = buildWhatsAppUrl(
    `Hello Nextora Parfums, I would like to order ${product.name} (${
      activeVariant?.volume_label || "50ml"
    }) priced at ${activeVariant ? formatInr(activeVariant.price_inr) : ""}.`
  );

  return (
    <div className="min-h-screen bg-[#F6F2E9] pb-20">
      {/* Breadcrumb */}
      <div className="border-b border-[#033C34]/12 bg-[#FAF8F3]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#033C34] hover:text-[#FFB800]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Collections
          </Link>
          <span className="font-mono-code text-xs uppercase tracking-[0.18em] text-[#5C6D68]">
            {product.batch_code}
          </span>
        </div>
      </div>

      {/* Main Split Stage */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Interactive 3D Studio + Editorial Mockup */}
          <div className="lg:col-span-7">
            <div className="relative h-[460px] border border-[#033C34]/20 bg-[#033C34] sm:h-[580px]">
              {/* Mode Switcher */}
              <div className="absolute top-4 left-4 z-20 flex border border-[#FFB800]/40 bg-[#022621]">
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    viewMode === "3d"
                      ? "bg-[#FFB800] font-semibold text-[#0A0D0C]"
                      : "text-[#F6F2E9] hover:text-[#FFB800]"
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  3D Flacon
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("photo")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    viewMode === "photo"
                      ? "bg-[#FFB800] font-semibold text-[#0A0D0C]"
                      : "text-[#F6F2E9] hover:text-[#FFB800]"
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Studio Mockup
                </button>
              </div>

              {viewMode === "3d" ? (
                <>
                  <PerfumeBottle3D
                    title={product.name}
                    subtitle={product.olfactory_family}
                    volumeLabel={activeVariant?.volume_label || "50ML SPRAY"}
                    liquidColor={product.liquid_color}
                    capFinish={product.cap_finish}
                    bottleStyle={product.bottle_style}
                    interactiveOrbit={true}
                  />
                  <div className="pointer-events-none absolute bottom-4 left-4 z-10 border border-[#FFB800]/30 bg-[#022621]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#FFB800]">
                    Drag to Rotate 360° · Scroll to Zoom
                  </div>
                </>
              ) : (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>

          {/* Right: Purchase & Olfactory Panel */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.26em] text-[#5C6D68]">
                  {product.collection_name}
                </span>
                <span className="border border-[#033C34]/20 px-2.5 py-1 font-mono-code text-[11px] text-[#033C34]">
                  {product.concentration}
                </span>
              </div>

              <h1 className="mt-3 font-serif-display text-4xl text-[#033C34] sm:text-5xl">
                {product.name}
              </h1>
              <p className="mt-2 font-serif-display text-xl italic text-[#5C6D68]">
                {product.subtitle}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-[#111917]/85">
                {product.description}
              </p>

              {product.editorial_story && (
                <p className="mt-3 border-l-2 border-[#FFB800] pl-3 text-xs leading-relaxed text-[#5C6D68]">
                  {product.editorial_story}
                </p>
              )}

              {/* Performance Indicators */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[#033C34]/12 py-4">
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#033C34]" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#5C6D68]">
                      Longevity
                    </p>
                    <p className="font-mono-code text-xs font-medium text-[#033C34]">
                      {product.longevity_hours}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Wind className="h-4 w-4 text-[#033C34]" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#5C6D68]">
                      Sillage
                    </p>
                    <p className="font-mono-code text-xs font-medium text-[#033C34]">
                      {product.sillage}
                    </p>
                  </div>
                </div>
              </div>

              {/* Variant Selector */}
              <div className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#5C6D68]">
                  Select Flacon Format &amp; Volume
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setVariantIdx(idx);
                        setQuantity(1);
                      }}
                      className={`flex items-center justify-between border p-3.5 text-left transition-colors ${
                        idx === variantIdx
                          ? "border-[#033C34] bg-[#033C34] text-[#F6F2E9]"
                          : "border-[#033C34]/20 bg-[#FAF8F3] text-[#033C34] hover:border-[#033C34]"
                      }`}
                    >
                      <div>
                        <span className="block font-mono-code text-xs font-semibold">
                          {v.volume_label}
                        </span>
                        <span
                          className={`mt-0.5 block text-[11px] ${
                            idx === variantIdx ? "text-[#FFB800]" : "text-[#5C6D68]"
                          }`}
                        >
                          {v.format_type}
                        </span>
                      </div>
                      <span className="font-mono-code text-sm font-semibold">
                        {formatInr(v.price_inr)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity & Cart Controls */}
              {activeVariant && (
                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#5C6D68]">
                    <span className="font-mono-code">SKU: {activeVariant.sku}</span>
                    <span>
                      {activeVariant.stock_qty > 0
                        ? `${activeVariant.stock_qty} units available`
                        : "Currently out of stock"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-stretch gap-3">
                    <div className="inline-flex items-center border border-[#033C34]/30 bg-[#FAF8F3]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-3.5 py-3 text-[#033C34] hover:bg-[#033C34]/10"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono-code px-4 text-sm font-semibold text-[#033C34]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) =>
                            Math.min(activeVariant.stock_qty, q + 1)
                          )
                        }
                        className="px-3.5 py-3 text-[#033C34] hover:bg-[#033C34]/10"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={activeVariant.stock_qty <= 0}
                      onClick={() => addToCart(product, activeVariant, quantity)}
                      className="glass-button glass-button--forest flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.22em] disabled:opacity-40"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Add to Bag · {formatInr(activeVariant.price_inr * quantity)}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Toggle wishlist"
                      className={`border px-4 py-3.5 transition-colors ${
                        wishlisted
                          ? "border-[#FFB800] bg-[#FFB800] text-[#0A0D0C]"
                          : "border-[#033C34]/30 bg-[#FAF8F3] text-[#033C34] hover:border-[#033C34]"
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>

                  <a
                    href={whatsappInquiry}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 border border-[#033C34]/25 bg-[#FAF8F3] py-3 text-xs uppercase tracking-[0.2em] text-[#033C34] hover:border-[#033C34]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Order via WhatsApp Concierge
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Olfactory Pyramid Breakdown */}
        <div className="mt-16 border border-[#033C34]/15 bg-[#FAF8F3] p-6 sm:p-10">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#5C6D68]">
            Olfactory Pyramid
          </p>
          <h2 className="mt-2 font-serif-display text-3xl text-[#033C34]">
            Notes &amp; Architecture
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            {(
              [
                ["top", "Top Notes · Opening"],
                ["heart", "Heart Notes · Core"],
                ["base", "Base Notes · Trail"],
              ] as const
            ).map(([layer, label]) => (
              <div key={layer} className="border-t-2 border-[#033C34] pt-4">
                <h3 className="text-xs uppercase tracking-[0.22em] text-[#033C34]">
                  {label}
                </h3>
                <div className="mt-4 space-y-4">
                  {notesByLayer[layer].map((note) => (
                    <div key={note.id}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#033C34]">
                          {note.name}
                        </span>
                        <span className="font-mono-code text-[#5C6D68]">
                          {note.intensity}%
                        </span>
                      </div>
                      {note.origin && (
                        <p className="text-[11px] text-[#5C6D68]">
                          Origin: {note.origin}
                        </p>
                      )}
                      <div className="mt-1.5 h-1.5 w-full bg-[#033C34]/10">
                        <div
                          className="h-full bg-[#FFB800]"
                          style={{ width: `${note.intensity}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

