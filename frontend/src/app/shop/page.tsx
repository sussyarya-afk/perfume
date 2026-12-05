"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/catalog/ProductCard";
import { api } from "@/lib/api";
import type { Collection, Product } from "@/types/perfume";

const CATEGORY_TABS = [
  { value: "all", label: "All Formats" },
  { value: "perfume", label: "50ml Extraits & EDP" },
  { value: "attar", label: "3/6/12ml Attars" },
  { value: "discovery", label: "10ml Travel Vials" },
  { value: "gifting", label: "Gifting Coffrets" },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCol = searchParams.get("collection") || "all";

  const [collections, setCollections] = useState<Collection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [selectedCollection, setSelectedCollection] = useState(initialCol);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    api.getCollections().then(setCollections).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      api
        .getProducts({
          q: query.trim() || undefined,
          collection: selectedCollection,
          category: selectedCategory,
          sort: sortBy === "featured" ? undefined : sortBy,
        })
        .then((data) => {
          if (active) setProducts(data);
        })
        .catch((err) => {
          if (active) setError(err?.message || "Unable to load fragrances.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, selectedCollection, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-[#F6F2E9] pb-20">
      {/* Page Header */}
      <section className="border-b border-[#FFB800]/20 bg-[#033C34] py-16 text-[#F6F2E9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#FFB800]">
            Nextora Parfums Catalog
          </p>
          <h1 className="mt-3 font-serif-display text-5xl sm:text-6xl">
            Fragrances &amp; Artisanal Attars
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F6F2E9]/78">
            Filter across our 50ml spray extraits, 10ml travel discovery vials,
            traditional 3ml/6ml/12ml pure attar oils, and bespoke gifting sets.
          </p>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="border-b border-[#033C34]/15 bg-[#FAF8F3]">
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5C6D68]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by scent, oud, saffron, jasmine..."
                aria-label="Search fragrances"
                className="w-full border border-[#033C34]/25 bg-[#F6F2E9] py-2.5 pr-9 pl-10 text-sm text-[#033C34] placeholder:text-[#5C6D68] focus:border-[#033C34] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#5C6D68] hover:text-[#033C34]"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Sort & Collection Dropdown */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#5C6D68]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#033C34]" />
                <span>Collection:</span>
              </div>
              <select
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                aria-label="Filter by collection"
                className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#033C34] focus:border-[#033C34] focus:outline-none"
              >
                <option value="all">All Houses</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#033C34] focus:border-[#033C34] focus:outline-none"
              >
                <option value="featured">Curated Order</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Additions</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSelectedCategory(tab.value)}
                className={`border px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors ${
                  selectedCategory === tab.value
                    ? "border-[#033C34] bg-[#033C34] text-[#F6F2E9]"
                    : "border-[#033C34]/20 bg-transparent text-[#033C34] hover:border-[#033C34]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {error ? (
          <div className="border border-red-800/30 bg-red-50 p-6 text-sm text-red-900">
            {error}
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-[440px] animate-pulse border border-[#033C34]/12 bg-[#FAF8F3]"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-[#033C34]/20 bg-[#FAF8F3] p-12 text-center">
            <p className="font-serif-display text-3xl text-[#033C34]">
              No matching creations found.
            </p>
            <p className="mt-2 text-sm text-[#5C6D68]">
              Reset filters or search for another note such as oud, saffron,
              sandalwood, or jasmine.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCollection("all");
                setSelectedCategory("all");
              }}
              className="glass-button glass-button--forest mt-6 px-6 py-2.5 text-xs uppercase tracking-[0.2em]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <p className="mb-6 font-mono-code text-xs uppercase tracking-[0.18em] text-[#5C6D68]">
              Showing {products.length} fragrance{products.length === 1 ? "" : "s"}
            </p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F2E9] p-12 text-center font-serif-display text-2xl text-[#033C34]">
          Loading Nextora Parfums Catalog...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}

