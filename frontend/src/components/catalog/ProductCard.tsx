"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatInr } from "@/lib/whatsapp";
import type { Product } from "@/types/perfume";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);

  const variant = product.variants[selectedIdx] ?? product.variants[0];
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="group flex flex-col border border-[#033C34]/15 bg-[#FAF8F3] transition-colors hover:border-[#033C34]">
      <div className="relative aspect-[4/5] overflow-hidden border-b border-[#033C34]/12 bg-[#033C34]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute top-3 left-3 border border-[#FFB800]/50 bg-[#022621]/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-[#FFB800]">
          {product.collection_name}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute top-3 right-3 border p-2 transition-colors ${
            wishlisted
              ? "border-[#FFB800] bg-[#FFB800] text-[#0A0D0C]"
              : "border-[#F6F2E9]/35 bg-[#022621]/80 text-[#F6F2E9] hover:border-[#FFB800]"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#5C6D68]">
            {product.concentration}
          </p>
          <Link href={`/products/${product.slug}`} className="mt-1.5 block">
            <h3 className="font-serif-display text-2xl font-medium text-[#033C34] transition-colors group-hover:text-[#022621]">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs leading-relaxed text-[#5C6D68]">
            {product.subtitle}
          </p>

          {/* Variant Selector Pills */}
          {product.variants.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {product.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`font-mono-code border px-2.5 py-1 text-[11px] transition-colors ${
                    idx === selectedIdx
                      ? "border-[#033C34] bg-[#033C34] text-[#F6F2E9]"
                      : "border-[#033C34]/20 bg-transparent text-[#033C34] hover:border-[#033C34]"
                  }`}
                >
                  {v.volume_label}
                </button>
              ))}
            </div>
          )}
        </div>

        {variant && (
          <div className="mt-5 flex items-center justify-between border-t border-[#033C34]/10 pt-4">
            <div>
              <span className="font-mono-code text-base font-semibold text-[#033C34]">
                {formatInr(variant.price_inr)}
              </span>
              <span className="ml-2 text-[11px] text-[#5C6D68]">
                {variant.stock_qty > 0 ? "In stock" : "Out of stock"}
              </span>
            </div>

            <button
              type="button"
              disabled={variant.stock_qty <= 0}
              onClick={() => addToCart(product, variant, 1)}
              className="glass-button glass-button--forest inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

