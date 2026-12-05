import type {
  AdminAnalytics,
  AuthUser,
  Collection,
  Inquiry,
  Order,
  Product,
  ProductVariant,
} from "@/types/perfume";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const finalHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string> | undefined),
  };
  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    cache: "no-store",
  });

  if (res.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const detail =
      (data as { detail?: string } | null)?.detail ||
      (typeof data === "object" && data !== null
        ? Object.values(data as Record<string, unknown>)
            .flat()
            .join(" ")
        : null) ||
      `Request failed with status ${res.status}`;
    throw new ApiError(detail, res.status, data);
  }

  return data as T;
}

export const api = {
  health: () =>
    request<{
      status: string;
      database_backend: string;
      razorpay_mode: string;
      instagram_handle: string;
    }>("/health/"),

  getCollections: () => request<Collection[]>("/collections/"),

  getProducts: (params?: {
    q?: string;
    collection?: string;
    category?: string;
    featured?: boolean;
    note?: string;
    sort?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set("q", params.q);
    if (params?.collection && params.collection !== "all")
      qs.set("collection", params.collection);
    if (params?.category && params.category !== "all")
      qs.set("category", params.category);
    if (params?.featured) qs.set("featured", "true");
    if (params?.note) qs.set("note", params.note);
    if (params?.sort) qs.set("sort", params.sort);
    const query = qs.toString();
    return request<Product[]>(`/products/${query ? `?${query}` : ""}`);
  },

  getProductBySlug: (slug: string) => request<Product>(`/products/${slug}/`),

  login: (payload: { email: string; password: string }) =>
    request<{ access: string; refresh: string; user: AuthUser }>("/auth/login/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  register: (payload: {
    email: string;
    password: string;
    first_name: string;
    last_name?: string;
    phone?: string;
    city?: string;
  }) =>
    request<{ access: string; refresh: string; user: AuthUser }>(
      "/auth/register/",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),

  me: (token: string) => request<AuthUser>("/auth/me/", { token }),

  updateProfile: (
    token: string,
    payload: Partial<{
      first_name: string;
      last_name: string;
      phone: string;
      city: string;
      state: string;
      pincode: string;
      address_line: string;
    }>
  ) =>
    request<AuthUser>("/auth/me/", {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    }),

  getWishlist: (token: string) =>
    request<Array<{ id: number; product: Product; created_at: string }>>(
      "/wishlist/",
      { token }
    ),

  addToWishlist: (token: string, productId: number) =>
    request<{ id: number; product: Product }>("/wishlist/", {
      method: "POST",
      token,
      body: JSON.stringify({ product_id: productId }),
    }),

  removeFromWishlist: (token: string, productId: number) =>
    request<void>(`/wishlist/?product_id=${productId}`, {
      method: "DELETE",
      token,
    }),

  checkout: (
    payload: {
      customer_name: string;
      email: string;
      phone: string;
      shipping_address: string;
      city: string;
      state: string;
      pincode: string;
      notes?: string;
      payment_method: "razorpay" | "whatsapp_concierge";
      items: Array<{ variant_id: number; quantity: number }>;
    },
    token?: string | null
  ) =>
    request<{
      order: Order;
      razorpay: {
        key_id: string;
        order_id: string;
        amount_paise: number;
        currency: string;
        mode: string;
      };
    }>("/orders/checkout/", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  verifyPayment: (payload: {
    order_number: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    request<{ order: Order }>("/orders/verify-payment/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  myOrders: (token: string) => request<Order[]>("/orders/my/", { token }),

  createInquiry: (payload: {
    name: string;
    email: string;
    phone?: string;
    inquiry_type: "concierge" | "wedding_gifting" | "corporate_bulk" | "retail";
    quantity_estimate?: string;
    message: string;
  }) =>
    request<Inquiry>("/inquiries/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Admin endpoints
  adminAnalytics: (token: string) =>
    request<AdminAnalytics>("/admin/analytics/", { token }),

  adminProducts: (token: string) =>
    request<Product[]>("/admin/products/", { token }),

  adminCreateProduct: (token: string, payload: Record<string, unknown>) =>
    request<Product>("/admin/products/", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  adminUpdateProduct: (
    token: string,
    productId: number,
    payload: Partial<Product>
  ) =>
    request<Product>(`/admin/products/${productId}/`, {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    }),

  adminUpdateVariant: (
    token: string,
    variantId: number,
    payload: Partial<ProductVariant>
  ) =>
    request<ProductVariant>(`/admin/variants/${variantId}/`, {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    }),

  adminOrders: (token: string) =>
    request<Order[]>("/admin/orders/", { token }),

  adminUpdateOrderStatus: (
    token: string,
    orderId: number,
    status: Order["status"]
  ) =>
    request<Order>(`/admin/orders/${orderId}/`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ status }),
    }),

  adminInquiries: (token: string) =>
    request<Inquiry[]>("/admin/inquiries/", { token }),

  adminUpdateInquiryStatus: (
    token: string,
    inquiryId: number,
    status: Inquiry["status"]
  ) =>
    request<Inquiry>(`/admin/inquiries/${inquiryId}/`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ status }),
    }),
};

