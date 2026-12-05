"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { api } from "@/lib/api";
import { buildWhatsAppUrl, formatInr } from "@/lib/whatsapp";
import type { Order } from "@/types/perfume";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, user, token } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Tamil Nadu");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "razorpay" | "whatsapp_concierge"
  >("razorpay");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [pendingSandbox, setPendingSandbox] = useState<{
    order: Order;
    razorpayOrderId: string;
    amountPaise: number;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) =>
        prev || `${user.first_name} ${user.last_name}`.trim()
      );
      setEmail((prev) => prev || user.email);
      if (user.profile) {
        setPhone((prev) => prev || user.profile?.phone || "");
        setCity((prev) => prev || user.profile?.city || "");
        setState((prev) => prev || user.profile?.state || "Tamil Nadu");
        setPincode((prev) => prev || user.profile?.pincode || "");
        setShippingAddress((prev) => prev || user.profile?.address_line || "");
      }
    }
  }, [user]);

  const shipping = cartSubtotal === 0 || cartSubtotal >= 2499 ? 0 : 149;
  const total = cartSubtotal + shipping;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await api.checkout(
        {
          customer_name: customerName,
          email,
          phone,
          shipping_address: shippingAddress,
          city,
          state,
          pincode,
          notes,
          payment_method: paymentMethod,
          items: cart.map((item) => ({
            variant_id: item.variantId,
            quantity: item.quantity,
          })),
        },
        token
      );

      if (paymentMethod === "whatsapp_concierge") {
        setCompletedOrder(res.order);
        clearCart();
        return;
      }

      if (res.razorpay.mode === "razorpay_test_keys") {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          throw new Error("Could not load Razorpay Checkout SDK.");
        }
        const rzp = new window.Razorpay({
          key: res.razorpay.key_id,
          amount: res.razorpay.amount_paise,
          currency: res.razorpay.currency,
          name: "NEXTORA PARFUMS",
          description: `Order ${res.order.order_number}`,
          order_id: res.razorpay.order_id,
          prefill: {
            name: customerName,
            email,
            contact: phone,
          },
          theme: { color: "#033C34" },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            const verified = await api.verifyPayment({
              order_number: res.order.order_number,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setCompletedOrder(verified.order);
            clearCart();
          },
        });
        rzp.open();
      } else {
        setPendingSandbox({
          order: res.order,
          razorpayOrderId: res.razorpay.order_id,
          amountPaise: res.razorpay.amount_paise,
        });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to initialize checkout.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmSimulatedPayment() {
    if (!pendingSandbox) return;
    setSubmitting(true);
    setError(null);
    try {
      const verified = await api.verifyPayment({
        order_number: pendingSandbox.order.order_number,
        razorpay_order_id: pendingSandbox.razorpayOrderId,
        razorpay_payment_id: `pay_test_${Date.now()}`,
        razorpay_signature: "simulated_test_signature",
      });
      setCompletedOrder(verified.order);
      setPendingSandbox(null);
      clearCart();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Test payment verification failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (completedOrder) {
    const waUrl = buildWhatsAppUrl(
      `Hello Nextora Parfums! Order ${completedOrder.order_number} confirmed for ${completedOrder.customer_name}. Total: ${formatInr(
        completedOrder.total_inr
      )}.`
    );

    return (
      <div className="min-h-screen bg-[#F6F2E9] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl border border-[#033C34]/20 bg-[#FAF8F3] p-8 sm:p-12">
          <div className="flex items-center gap-3 text-[#033C34]">
            <CheckCircle2 className="h-7 w-7 text-[#FFB800]" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#5C6D68]">
                Order Recorded
              </p>
              <h1 className="font-serif-display text-3xl sm:text-4xl">
                Thank You, {completedOrder.customer_name}
              </h1>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#033C34]/12 py-4 text-xs">
            <div>
              <span className="block uppercase tracking-[0.18em] text-[#5C6D68]">
                Order Number
              </span>
              <span className="font-mono-code mt-1 block text-sm font-semibold text-[#033C34]">
                {completedOrder.order_number}
              </span>
            </div>
            <div>
              <span className="block uppercase tracking-[0.18em] text-[#5C6D68]">
                Status
              </span>
              <span className="font-mono-code mt-1 block text-sm font-semibold uppercase text-[#033C34]">
                {completedOrder.status} ({completedOrder.payment_mode})
              </span>
            </div>
          </div>

          <ul className="mt-6 divide-y divide-[#033C34]/10 text-sm">
            {completedOrder.items.map((item) => (
              <li key={item.id} className="flex justify-between py-3">
                <span>
                  {item.product_name}{" "}
                  <span className="text-xs text-[#5C6D68]">
                    ({item.volume_label} × {item.quantity})
                  </span>
                </span>
                <span className="font-mono-code font-medium">
                  {formatInr(item.line_total_inr)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between border-t border-[#033C34]/20 pt-4 font-semibold text-[#033C34]">
            <span className="text-xs uppercase tracking-[0.2em]">Total</span>
            <span className="font-mono-code text-lg">
              {formatInr(completedOrder.total_inr)}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-button glass-button--forest inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.2em]"
            >
              <MessageCircle className="h-4 w-4" />
              Share Receipt on WhatsApp
            </a>
            <Link
              href="/shop"
              className="inline-flex items-center border border-[#033C34]/30 px-5 py-3 text-xs uppercase tracking-[0.2em] text-[#033C34]"
            >
              Continue Exploring
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F2E9] pb-20">
      <section className="border-b border-[#FFB800]/20 bg-[#033C34] py-12 text-[#F6F2E9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
            Razorpay Test Mode · Secure Checkout
          </p>
          <h1 className="mt-2 font-serif-display text-5xl">Checkout</h1>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {cart.length === 0 ? (
          <div className="border border-[#033C34]/20 bg-[#FAF8F3] p-12 text-center">
            <h2 className="font-serif-display text-3xl text-[#033C34]">
              No fragrances in your bag yet.
            </h2>
            <Link
              href="/shop"
              className="glass-button glass-button--forest mt-6 inline-block px-6 py-3 text-xs uppercase tracking-[0.2em]"
            >
              Return to Shop
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="grid grid-cols-1 gap-10 lg:grid-cols-12"
          >
            <div className="space-y-8 lg:col-span-7">
              {error && (
                <div className="border border-red-700/40 bg-red-50 p-4 text-sm text-red-900">
                  {error}
                </div>
              )}

              <div className="border border-[#033C34]/15 bg-[#FAF8F3] p-6 sm:p-8">
                <h2 className="font-serif-display text-2xl text-[#033C34]">
                  1. Delivery Details
                </h2>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                      Full Name *
                    </label>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                      className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                      Street Address *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                      City *
                    </label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                      State *
                    </label>
                    <input
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                      PIN Code *
                    </label>
                    <input
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                      Gift Note (Optional)
                    </label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border border-[#033C34]/15 bg-[#FAF8F3] p-6 sm:p-8">
                <h2 className="font-serif-display text-2xl text-[#033C34]">
                  2. Payment Method
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("razorpay")}
                    className={`border p-4 text-left transition-colors ${
                      paymentMethod === "razorpay"
                        ? "border-[#033C34] bg-[#033C34] text-[#F6F2E9]"
                        : "border-[#033C34]/20 bg-[#F6F2E9] text-[#033C34]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-[#FFB800]" />
                      <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                        Razorpay (Test Mode)
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-xs ${
                        paymentMethod === "razorpay"
                          ? "text-[#F6F2E9]/75"
                          : "text-[#5C6D68]"
                      }`}
                    >
                      UPI, Cards &amp; Netbanking via Razorpay Test Gateway.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("whatsapp_concierge")}
                    className={`border p-4 text-left transition-colors ${
                      paymentMethod === "whatsapp_concierge"
                        ? "border-[#033C34] bg-[#033C34] text-[#F6F2E9]"
                        : "border-[#033C34]/20 bg-[#F6F2E9] text-[#033C34]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-[#FFB800]" />
                      <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                        WhatsApp Concierge
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-xs ${
                        paymentMethod === "whatsapp_concierge"
                          ? "text-[#F6F2E9]/75"
                          : "text-[#5C6D68]"
                      }`}
                    >
                      Reserve order &amp; finalize dispatch directly with the atelier.
                    </p>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-[#033C34]/20 bg-[#FAF8F3] p-6 sm:p-8">
                <h2 className="font-serif-display text-2xl text-[#033C34]">
                  Bag Summary
                </h2>
                <ul className="mt-5 divide-y divide-[#033C34]/12 text-sm">
                  {cart.map((item) => (
                    <li
                      key={item.variantId}
                      className="flex items-center justify-between py-3"
                    >
                      <div>
                        <p className="font-medium text-[#033C34]">{item.name}</p>
                        <p className="font-mono-code text-xs text-[#5C6D68]">
                          {item.volumeLabel} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-mono-code font-medium text-[#033C34]">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-[#033C34]/15 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#5C6D68]">Subtotal</dt>
                    <dd className="font-mono-code">{formatInr(cartSubtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#5C6D68]">Courier</dt>
                    <dd className="font-mono-code">
                      {shipping === 0 ? "Complimentary" : formatInr(shipping)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#033C34]/15 pt-3 text-base font-semibold text-[#033C34]">
                    <dt>Total Payable</dt>
                    <dd className="font-mono-code">{formatInr(total)}</dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  disabled={submitting}
                  className="glass-button glass-button--forest mt-6 flex w-full items-center justify-center gap-2 py-4 text-xs uppercase tracking-[0.22em] disabled:opacity-50"
                >
                  <Lock className="h-4 w-4" />
                  {submitting
                    ? "Preparing Order..."
                    : paymentMethod === "razorpay"
                      ? `Pay ${formatInr(total)} (Test Mode)`
                      : "Confirm Concierge Order"}
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      {/* Simulated Razorpay Test-Mode Modal (used when live test keys aren't supplied in .env) */}
      {pendingSandbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0D0C]/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Razorpay Test Mode Sandbox"
        >
          <div className="w-full max-w-md border border-[#FFB800] bg-[#FAF8F3] shadow-2xl">
            <div className="flex items-center justify-between bg-[#033C34] px-6 py-4 text-[#F6F2E9]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#FFB800]" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Razorpay Test Mode
                </span>
              </div>
              <span className="font-mono-code text-xs text-[#FFB800]">
                {formatInr(pendingSandbox.amountPaise / 100)}
              </span>
            </div>

            <div className="p-6">
              <p className="text-xs uppercase tracking-[0.18em] text-[#5C6D68]">
                Sandbox Authorization (No Real Charge)
              </p>
              <p className="mt-2 font-serif-display text-2xl text-[#033C34]">
                Nextora Parfums Checkout
              </p>
              <p className="font-mono-code mt-2 text-xs text-[#5C6D68]">
                Order: {pendingSandbox.order.order_number} · RP ID:{" "}
                {pendingSandbox.razorpayOrderId}
              </p>

              <div className="mt-5 border border-[#033C34]/15 bg-[#F6F2E9] p-4 text-xs text-[#033C34]">
                Local environment has blank <code>RAZORPAY_KEY_ID</code>, so the
                server issued a verified test-mode sandbox token. Clicking
                below verifies the order and updates inventory in the database.
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setPendingSandbox(null)}
                  className="flex-1 border border-[#033C34]/30 py-3 text-xs uppercase tracking-[0.18em] text-[#033C34]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={confirmSimulatedPayment}
                  className="glass-button glass-button--forest flex-1 py-3 text-xs uppercase tracking-[0.18em]"
                >
                  {submitting ? "Verifying..." : "Authorize Test Payment"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

