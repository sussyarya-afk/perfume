"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  MessageSquare,
  Package,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { api } from "@/lib/api";
import { formatInr } from "@/lib/whatsapp";
import type {
  AdminAnalytics,
  Collection,
  Inquiry,
  Order,
  Product,
} from "@/types/perfume";

export default function AdminDashboardPage() {
  const { user, token, login, logout } = useStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<"inventory" | "orders" | "inquiries">(
    "inventory"
  );
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  // Create product form state
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newCollectionId, setNewCollectionId] = useState<number>(1);
  const [newCategory, setNewCategory] = useState<
    "perfume" | "attar" | "discovery" | "gifting"
  >("perfume");
  const [newPrice, setNewPrice] = useState("1590");
  const [newStock, setNewStock] = useState("25");
  const [newSku, setNewSku] = useState("");

  const loadAdminData = useCallback(async () => {
    if (!token || !user?.is_staff) return;
    setLoading(true);
    try {
      const [ana, prods, cols, ords, inqs] = await Promise.all([
        api.adminAnalytics(token),
        api.adminProducts(token),
        api.getCollections(),
        api.adminOrders(token),
        api.adminInquiries(token),
      ]);
      setAnalytics(ana);
      setProducts(prods);
      setCollections(cols);
      if (cols[0]) setNewCollectionId(cols[0].id);
      setOrders(ords);
      setInquiries(inqs);
    } catch (err: unknown) {
      setBanner(
        err instanceof Error ? err.message : "Failed to load admin metrics."
      );
    } finally {
      setLoading(false);
    }
  }, [token, user?.is_staff]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  async function handleStaffLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    try {
      const logged = await login(email, password);
      if (!logged.is_staff) {
        setAuthError("This account does not have Atelier Staff permissions.");
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : "Login failed.");
    }
  }

  async function updateVariantStock(variantId: number, stockQty: number) {
    if (!token) return;
    await api.adminUpdateVariant(token, variantId, {
      stock_qty: Math.max(0, stockQty),
    });
    setBanner("Inventory updated.");
    await loadAdminData();
  }

  async function updateOrderStatus(orderId: number, status: Order["status"]) {
    if (!token) return;
    await api.adminUpdateOrderStatus(token, orderId, status);
    setBanner(`Order status updated to ${status}.`);
    await loadAdminData();
  }

  async function updateInquiryStatus(
    inquiryId: number,
    status: Inquiry["status"]
  ) {
    if (!token) return;
    await api.adminUpdateInquiryStatus(token, inquiryId, status);
    setBanner(`Inquiry marked as ${status}.`);
    await loadAdminData();
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    await api.adminCreateProduct(token, {
      name: newName,
      slug: newSlug,
      subtitle: newSubtitle,
      collection: newCollectionId,
      category: newCategory,
      concentration: newCategory === "attar" ? "100% Pure Attar" : "Eau de Parfum",
      olfactory_family: "House Signature",
      description: `${newName} — ${newSubtitle}`,
      default_volume_ml: newCategory === "attar" ? 6 : 50,
      default_volume_label: newCategory === "attar" ? "6ml Attar" : "50ml Spray",
      default_format_type: newCategory === "attar" ? "Pure Attar Oil" : "Eau de Parfum",
      default_price_inr: Number(newPrice),
      default_stock_qty: Number(newStock),
      default_sku: newSku,
      image_url: "/images/products/oud-sovereign.jpg",
    });
    setShowCreate(false);
    setNewName("");
    setNewSlug("");
    setNewSubtitle("");
    setNewSku("");
    setBanner("New fragrance published to catalog.");
    await loadAdminData();
  }

  if (!user || !user.is_staff) {
    return (
      <div className="min-h-screen bg-[#F6F2E9] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md border border-[#033C34]/20 bg-[#FAF8F3] p-8">
          <div className="flex items-center gap-2 text-[#033C34]">
            <ShieldCheck className="h-5 w-5 text-[#FFB800]" />
            <h1 className="font-serif-display text-3xl">Atelier Admin</h1>
          </div>
          <p className="mt-2 text-xs text-[#5C6D68]">
            Sign in with staff credentials to manage fragrance inventory,
            orders, and gifting inquiries.
          </p>

          {authError && (
            <div className="mt-4 border border-red-700/40 bg-red-50 p-3 text-xs text-red-900">
              {authError}
            </div>
          )}

          <form onSubmit={handleStaffLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-[#5C6D68]">
                Staff Email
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
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full border border-[#033C34] bg-[#033C34] py-3 text-xs uppercase tracking-[0.2em] text-[#F6F2E9] hover:bg-[#FFB800] hover:text-[#0A0D0C]"
            >
              Access Admin Console
            </button>
          </form>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F2E9] pb-20">
      <section className="border-b border-[#FFB800]/20 bg-[#033C34] py-12 text-[#F6F2E9]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
              Operations &amp; Inventory Console
            </p>
            <h1 className="mt-2 font-serif-display text-5xl">
              Nextora Atelier Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={logout}
            className="border border-[#FFB800]/50 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#FFB800]"
          >
            Sign Out
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {banner && (
          <div className="mb-6 flex items-center justify-between border border-[#033C34] bg-[#033C34] px-4 py-3 text-xs text-[#F6F2E9]">
            <span>{banner}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-[#FFB800]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* KPI Cards */}
        {analytics && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="border border-[#033C34]/15 bg-[#FAF8F3] p-5">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#5C6D68]">
                Paid Revenue
              </p>
              <p className="font-mono-code mt-2 text-2xl font-semibold text-[#033C34]">
                {formatInr(analytics.paid_revenue_inr)}
              </p>
            </div>
            <div className="border border-[#033C34]/15 bg-[#FAF8F3] p-5">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#5C6D68]">
                Total Orders
              </p>
              <p className="font-mono-code mt-2 text-2xl font-semibold text-[#033C34]">
                {analytics.total_orders}{" "}
                <span className="text-xs font-normal text-[#5C6D68]">
                  ({analytics.pending_orders} pending)
                </span>
              </p>
            </div>
            <div className="border border-[#033C34]/15 bg-[#FAF8F3] p-5">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#5C6D68]">
                Active SKUs / Low Stock
              </p>
              <p className="font-mono-code mt-2 flex items-center gap-2 text-2xl font-semibold text-[#033C34]">
                {analytics.active_products}
                {analytics.low_stock_variants > 0 && (
                  <span className="inline-flex items-center gap-1 bg-[#FFB800] px-2 py-0.5 text-xs text-[#0A0D0C]">
                    <AlertTriangle className="h-3 w-3" />
                    {analytics.low_stock_variants} low
                  </span>
                )}
              </p>
            </div>
            <div className="border border-[#033C34]/15 bg-[#FAF8F3] p-5">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#5C6D68]">
                Open Inquiries
              </p>
              <p className="font-mono-code mt-2 text-2xl font-semibold text-[#033C34]">
                {analytics.open_inquiries}
              </p>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#033C34]/15 pb-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["inventory", "Inventory & Products", BarChart3],
                ["orders", "Orders", Package],
                ["inquiries", "Gifting & Inquiries", MessageSquare],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs uppercase tracking-[0.18em] ${
                  tab === key
                    ? "border-[#033C34] bg-[#033C34] text-[#F6F2E9]"
                    : "border-[#033C34]/20 bg-[#FAF8F3] text-[#033C34]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {tab === "inventory" && (
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[#033C34] bg-[#FFB800] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0A0D0C]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Fragrance
            </button>
          )}
        </div>

        {showCreate && tab === "inventory" && (
          <form
            onSubmit={handleCreateProduct}
            className="mt-6 grid grid-cols-1 gap-4 border border-[#033C34]/20 bg-[#FAF8F3] p-6 sm:grid-cols-3"
          >
            <input
              required
              placeholder="Fragrance Name"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setNewSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "")
                );
              }}
              className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="URL Slug"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Notes Subtitle"
              value={newSubtitle}
              onChange={(e) => setNewSubtitle(e.target.value)}
              className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
            />
            <select
              value={newCollectionId}
              onChange={(e) => setNewCollectionId(Number(e.target.value))}
              className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
            >
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(
                  e.target.value as "perfume" | "attar" | "discovery" | "gifting"
                )
              }
              className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
            >
              <option value="perfume">50ml Perfume</option>
              <option value="attar">Pure Attar</option>
              <option value="discovery">10ml Discovery</option>
              <option value="gifting">Gifting Coffret</option>
            </select>
            <input
              required
              placeholder="SKU (e.g. NXT-NEW-50)"
              value={newSku}
              onChange={(e) => setNewSku(e.target.value)}
              className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              placeholder="Price (INR)"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              placeholder="Initial Stock"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              className="border border-[#033C34]/25 bg-[#F6F2E9] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="border border-[#033C34] bg-[#033C34] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#F6F2E9]"
            >
              Publish Fragrance
            </button>
          </form>
        )}

        {loading ? (
          <p className="mt-8 text-sm text-[#5C6D68]">Refreshing dashboard...</p>
        ) : tab === "inventory" ? (
          <div className="mt-6 space-y-4">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="border border-[#033C34]/15 bg-[#FAF8F3] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#033C34]/10 pb-3">
                  <div>
                    <h2 className="font-serif-display text-2xl text-[#033C34]">
                      {prod.name}
                    </h2>
                    <p className="text-xs text-[#5C6D68]">
                      {prod.collection_name} · {prod.concentration}
                    </p>
                  </div>
                  <span className="font-mono-code text-xs text-[#033C34]">
                    Total Stock: {prod.total_stock}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  {prod.variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between border border-[#033C34]/15 bg-[#F6F2E9] p-3 text-xs"
                    >
                      <div>
                        <p className="font-mono-code font-semibold text-[#033C34]">
                          {v.volume_label}
                        </p>
                        <p className="font-mono-code text-[#5C6D68]">
                          {formatInr(v.price_inr)} · {v.sku}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateVariantStock(v.id, v.stock_qty - 1)
                          }
                          className="border border-[#033C34]/25 px-2 py-1"
                        >
                          -
                        </button>
                        <span className="font-mono-code w-8 text-center font-semibold">
                          {v.stock_qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateVariantStock(v.id, v.stock_qty + 5)
                          }
                          className="border border-[#033C34]/25 px-2 py-1"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "orders" ? (
          <div className="mt-6 space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-[#5C6D68]">No orders placed yet.</p>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="border border-[#033C34]/15 bg-[#FAF8F3] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono-code text-sm font-semibold text-[#033C34]">
                        {ord.order_number} · {ord.customer_name}
                      </p>
                      <p className="text-xs text-[#5C6D68]">
                        {ord.email} · {ord.phone} · {ord.city}, {ord.state}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono-code text-base font-semibold text-[#033C34]">
                        {formatInr(ord.total_inr)}
                      </span>
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            ord.id,
                            e.target.value as Order["status"]
                          )
                        }
                        className="border border-[#033C34]/30 bg-[#F6F2E9] px-3 py-1.5 font-mono-code text-xs uppercase text-[#033C34]"
                      >
                        <option value="pending">pending</option>
                        <option value="paid">paid</option>
                        <option value="processing">processing</option>
                        <option value="shipped">shipped</option>
                        <option value="delivered">delivered</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {inquiries.length === 0 ? (
              <p className="text-sm text-[#5C6D68]">No inquiries received yet.</p>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="border border-[#033C34]/15 bg-[#FAF8F3] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-serif-display text-xl text-[#033C34]">
                        {inq.name}{" "}
                        <span className="font-mono-code ml-2 text-xs uppercase text-[#5C6D68]">
                          [{inq.inquiry_type}]
                        </span>
                      </p>
                      <p className="text-xs text-[#5C6D68]">
                        {inq.email} {inq.phone ? `· ${inq.phone}` : ""}{" "}
                        {inq.quantity_estimate
                          ? `· Est: ${inq.quantity_estimate}`
                          : ""}
                      </p>
                      <p className="mt-3 text-sm text-[#111917]">
                        {inq.message}
                      </p>
                    </div>
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        updateInquiryStatus(
                          inq.id,
                          e.target.value as Inquiry["status"]
                        )
                      }
                      className="border border-[#033C34]/30 bg-[#F6F2E9] px-3 py-1.5 font-mono-code text-xs uppercase text-[#033C34]"
                    >
                      <option value="new">new</option>
                      <option value="in_review">in_review</option>
                      <option value="responded">responded</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}

