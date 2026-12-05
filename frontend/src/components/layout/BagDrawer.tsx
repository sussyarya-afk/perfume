"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatInr } from "@/lib/whatsapp";

export default function BagDrawer() {
  const {
    cart,
    cartSubtotal,
    isBagOpen,
    setBagOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  if (!isBagOpen) return null;

  const freeShippingRemaining = Math.max(0, 2499 - cartSubtotal);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0A0D0C]/70"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0"
        onClick={() => setBagOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#FFB800]/30 bg-[#FAF8F3] text-[#111917] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#033C34]/15 bg-[#033C34] px-6 py-5 text-[#F6F2E9]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#FFB800]" />
            <h2 className="font-serif-display text-xl tracking-[0.12em]">
              YOUR ATELIER BAG
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setBagOpen(false)}
            className="border border-[#FFB800]/40 p-1.5 text-[#F6F2E9] hover:bg-[#FFB800] hover:text-[#0A0D0C]"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Complimentary Shipping Meter */}
        <div className="border-b border-[#033C34]/10 bg-[#F6F2E9] px-6 py-3">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#033C34]">
            {freeShippingRemaining === 0
              ? "Complimentary Pan-India Courier Unlocked"
              : `Add ${formatInr(freeShippingRemaining)} more for complimentary pan-India shipping`}
          </p>
          <div className="mt-2 h-1 w-full bg-[#033C34]/15">
            <div
              className="h-full bg-[#FFB800] transition-all duration-300"
              style={{
                width: `${Math.min(100, (cartSubtotal / 2499) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif-display text-2xl text-[#033C34]">
                Your bag is currently empty.
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#5C6D68]">
                Explore our 50ml Extraits, 10ml Discovery Vials, and concentrated
                3ml–12ml Attars.
              </p>
              <Link
                href="/shop"
                onClick={() => setBagOpen(false)}
                className="glass-button glass-button--forest mt-6 px-6 py-3 text-xs uppercase tracking-[0.2em]"
              >
                Explore Fragrances
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#033C34]/12">
              {cart.map((item) => (
                <li key={item.variantId} className="flex gap-4 py-4">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 border border-[#033C34]/15 object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={() => setBagOpen(false)}
                          className="font-serif-display text-lg font-medium text-[#033C34] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="font-mono-code text-[11px] uppercase text-[#5C6D68]">
                          {item.volumeLabel} · {item.formatType}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.variantId)}
                        className="text-[#5C6D68] hover:text-red-700"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#033C34]/25">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="px-2.5 py-1 text-[#033C34] hover:bg-[#033C34]/10"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono-code px-3 text-xs">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="px-2.5 py-1 text-[#033C34] hover:bg-[#033C34]/10"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono-code text-sm font-semibold text-[#033C34]">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Actions */}
        {cart.length > 0 && (
          <div className="border-t border-[#033C34]/15 bg-[#F6F2E9] px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="uppercase tracking-[0.18em] text-[#5C6D68]">
                Subtotal
              </span>
              <span className="font-mono-code text-lg font-semibold text-[#033C34]">
                {formatInr(cartSubtotal)}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={() => setBagOpen(false)}
                className="border border-[#033C34] px-4 py-3 text-center text-xs uppercase tracking-[0.18em] text-[#033C34] hover:bg-[#033C34]/5"
              >
                Review Bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setBagOpen(false)}
                className="glass-button glass-button--forest px-4 py-3 text-center text-xs uppercase tracking-[0.18em]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

