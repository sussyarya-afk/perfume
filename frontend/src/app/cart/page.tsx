"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl, formatInr } from "@/lib/whatsapp";

export default function CartPage() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart } = useStore();

  const shipping = cartSubtotal === 0 || cartSubtotal >= 2499 ? 0 : 149;
  const total = cartSubtotal + shipping;

  const whatsappSummary = buildWhatsAppUrl(
    `Hello Nextora Parfums, I would like to place an order:\n${cart
      .map(
        (i) =>
          `- ${i.name} (${i.volumeLabel}) × ${i.quantity} = ${formatInr(
            i.priceInr * i.quantity
          )}`
      )
      .join("\n")}\nTotal: ${formatInr(total)}`
  );

  return (
    <div className="min-h-screen bg-[#F6F2E9] pb-20">
      <section className="border-b border-[#FFB800]/20 bg-[#033C34] py-14 text-[#F6F2E9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
            Atelier Bag
          </p>
          <h1 className="mt-2 font-serif-display text-5xl">Shopping Cart</h1>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {cart.length === 0 ? (
          <div className="border border-[#033C34]/20 bg-[#FAF8F3] p-12 text-center">
            <h2 className="font-serif-display text-3xl text-[#033C34]">
              Your shopping bag is empty.
            </h2>
            <p className="mt-2 text-sm text-[#5C6D68]">
              Discover 50ml extraits, 10ml travel vials, and pure attars.
            </p>
            <Link
              href="/shop"
              className="glass-button glass-button--forest mt-6 inline-flex items-center gap-2 px-6 py-3 text-xs uppercase tracking-[0.2em]"
            >
              Browse Fragrances
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="divide-y divide-[#033C34]/15 border border-[#033C34]/15 bg-[#FAF8F3]">
                {cart.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-24 w-24 shrink-0 border border-[#033C34]/15 object-cover"
                      />
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          className="font-serif-display text-2xl text-[#033C34] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="font-mono-code mt-1 text-xs text-[#5C6D68]">
                          {item.volumeLabel} · {item.formatType} · SKU {item.sku}
                        </p>
                        <p className="font-mono-code mt-1 text-sm font-medium text-[#033C34]">
                          {formatInr(item.priceInr)} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:justify-end">
                      <div className="inline-flex items-center border border-[#033C34]/25 bg-[#F6F2E9]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="px-3 py-2 text-[#033C34]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono-code px-3 text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="px-3 py-2 text-[#033C34]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono-code w-24 text-right text-base font-semibold text-[#033C34]">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.variantId)}
                        className="text-[#5C6D68] hover:text-red-700"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="border border-[#033C34]/20 bg-[#FAF8F3] p-6">
                <h2 className="font-serif-display text-2xl text-[#033C34]">
                  Order Summary
                </h2>
                <dl className="mt-5 space-y-3 border-b border-[#033C34]/12 pb-5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#5C6D68]">Subtotal</dt>
                    <dd className="font-mono-code font-medium text-[#033C34]">
                      {formatInr(cartSubtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#5C6D68]">Pan-India Courier</dt>
                    <dd className="font-mono-code font-medium text-[#033C34]">
                      {shipping === 0 ? "Complimentary" : formatInr(shipping)}
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#5C6D68]">
                    Total
                  </span>
                  <span className="font-mono-code text-xl font-semibold text-[#033C34]">
                    {formatInr(total)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="glass-button glass-button--forest mt-6 flex w-full items-center justify-center gap-2 py-3.5 text-xs uppercase tracking-[0.22em]"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={whatsappSummary}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 border border-[#033C34]/25 py-3 text-xs uppercase tracking-[0.18em] text-[#033C34] hover:border-[#033C34]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send Order via WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

