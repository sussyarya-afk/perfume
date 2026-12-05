"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, LogOut, Package, User as UserIcon } from "lucide-react";
import ProductCard from "@/components/catalog/ProductCard";
import { useStore } from "@/context/StoreContext";
import { api } from "@/lib/api";
import { formatInr } from "@/lib/whatsapp";
import type { Order, Product } from "@/types/perfume";

export default function AccountPage() {
  const { user, token, authReady, wishlistIds, login, register, logout } =
    useStore();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
    api.getProducts().then(setAllProducts).catch(() => {});
  }, []);

  useEffect(() => {
    if (token) {
      api.myOrders(token).then(setOrders).catch(() => {});
    } else {
      setOrders([]);
    }
  }, [token]);

  const wishlistedProducts = allProducts.filter((p) =>
    wishlistIds.includes(p.id)
  );

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setAuthError(null);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({
          email,
          password,
          first_name: firstName,
          last_name: lastName,
          phone,
          city,
        });
      }
    } catch (err: unknown) {
      setAuthError(
        err instanceof Error ? err.message : "Authentication failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F2E9] pb-20">
      <section className="border-b border-[#FFB800]/20 bg-[#033C34] py-14 text-[#F6F2E9]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
              Client Profile &amp; Saved Wardrobe
            </p>
            <h1 className="mt-2 font-serif-display text-5xl">
              {user ? `Welcome, ${user.first_name || user.email}` : "Customer Account"}
            </h1>
          </div>
          {user && (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 border border-[#FFB800]/50 px-4 py-2.5 text-xs uppercase tracking-[0.18em] text-[#FFB800] hover:bg-[#FFB800] hover:text-[#0A0D0C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {!authReady ? (
          <div className="p-8 text-sm text-[#5C6D68]">Checking session...</div>
        ) : !user ? (
          <div className="mx-auto max-w-lg border border-[#033C34]/20 bg-[#FAF8F3] p-8">
            <div className="grid grid-cols-2 border border-[#033C34]/20">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`py-3 text-xs uppercase tracking-[0.2em] ${
                  mode === "login"
                    ? "bg-[#033C34] text-[#F6F2E9]"
                    : "text-[#033C34]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`py-3 text-xs uppercase tracking-[0.2em] ${
                  mode === "register"
                    ? "bg-[#033C34] text-[#F6F2E9]"
                    : "text-[#033C34]"
                }`}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <div className="mt-4 border border-red-700/40 bg-red-50 p-3 text-xs text-red-900">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuth} className="mt-6 space-y-4">
              {mode === "register" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                      First Name *
                    </label>
                    <input
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="mt-1 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                      Last Name
                    </label>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="mt-1 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
                />
              </div>

              {mode === "register" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                      Phone
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                      City
                    </label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="glass-button glass-button--forest w-full py-3.5 text-xs uppercase tracking-[0.22em]"
              >
                {submitting
                  ? "Authenticating..."
                  : mode === "login"
                    ? "Sign In"
                    : "Create Customer Account"}
              </button>
            </form>

          </div>
        ) : (
          <div className="space-y-12">
            {/* Profile & Orders */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="border border-[#033C34]/15 bg-[#FAF8F3] p-6 lg:col-span-4">
                <div className="flex items-center gap-2 text-[#033C34]">
                  <UserIcon className="h-4 w-4 text-[#FFB800]" />
                  <h2 className="font-serif-display text-2xl">Profile</h2>
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                      Name
                    </dt>
                    <dd className="text-[#033C34]">
                      {user.first_name} {user.last_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                      Email
                    </dt>
                    <dd className="font-mono-code text-xs text-[#033C34]">
                      {user.email}
                    </dd>
                  </div>
                  {user.profile?.city && (
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                        City
                      </dt>
                      <dd className="text-[#033C34]">{user.profile.city}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="border border-[#033C34]/15 bg-[#FAF8F3] p-6 lg:col-span-8">
                <div className="flex items-center gap-2 text-[#033C34]">
                  <Package className="h-4 w-4 text-[#FFB800]" />
                  <h2 className="font-serif-display text-2xl">Order History</h2>
                </div>
                {orders.length === 0 ? (
                  <p className="mt-4 text-sm text-[#5C6D68]">
                    No orders recorded under this account yet.{" "}
                    <Link href="/shop" className="underline text-[#033C34]">
                      Explore fragrances
                    </Link>
                    .
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="border border-[#033C34]/12 bg-[#F6F2E9] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-code text-xs font-semibold text-[#033C34]">
                            {order.order_number}
                          </span>
                          <span className="border border-[#033C34]/30 px-2.5 py-0.5 font-mono-code text-[11px] uppercase text-[#033C34]">
                            {order.status}
                          </span>
                          <span className="font-mono-code text-sm font-semibold text-[#033C34]">
                            {formatInr(order.total_inr)}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-[#5C6D68]">
                          {order.items
                            .map(
                              (i) =>
                                `${i.product_name} (${i.volume_label}) × ${i.quantity}`
                            )
                            .join(", ")}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Saved Wishlist (accessible to both guests & logged-in customers) */}
        <div id="wishlist" className="mt-16">
          <div className="flex items-center gap-2 border-b border-[#033C34]/15 pb-4">
            <Heart className="h-4 w-4 text-[#033C34]" />
            <h2 className="font-serif-display text-3xl text-[#033C34]">
              Saved Scent Wardrobe ({wishlistedProducts.length})
            </h2>
          </div>

          {wishlistedProducts.length === 0 ? (
            <p className="mt-6 text-sm text-[#5C6D68]">
              Tap the heart icon on any fragrance to curate your personal
              wardrobe here.
            </p>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {wishlistedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

