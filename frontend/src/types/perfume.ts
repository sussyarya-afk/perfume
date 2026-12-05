export interface Collection {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  sort_order: number;
  product_count: number;
}

export interface ProductVariant {
  id: number;
  volume_ml: number;
  volume_label: string;
  format_type: string;
  price_inr: number;
  stock_qty: number;
  sku: string;
}

export interface ScentNote {
  id: number;
  layer: "top" | "heart" | "base";
  name: string;
  origin: string;
  intensity: number;
}

export type BottleStyle = "prism" | "monolith" | "attar" | "discovery";

export interface Product {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  collection: number;
  collection_slug: string;
  collection_name: string;
  category: "perfume" | "attar" | "discovery" | "gifting";
  concentration: string;
  olfactory_family: string;
  description: string;
  editorial_story: string;
  longevity_hours: string;
  sillage: string;
  batch_code: string;
  is_featured: boolean;
  is_active: boolean;
  image_url: string;
  liquid_color: string;
  cap_finish: string;
  bottle_style: BottleStyle;
  min_price_inr: number;
  total_stock: number;
  variants: ProductVariant[];
  notes: ScentNote[];
  created_at: string;
}

export interface CartItem {
  variantId: number;
  productId: number;
  slug: string;
  name: string;
  subtitle: string;
  volumeLabel: string;
  formatType: string;
  sku: string;
  priceInr: number;
  quantity: number;
  imageUrl: string;
  maxStock: number;
}

export interface UserProfile {
  phone: string;
  city: string;
  state: string;
  pincode: string;
  address_line: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  profile?: UserProfile;
}

export interface OrderItem {
  id: number;
  variant: number | null;
  product_name: string;
  volume_label: string;
  sku: string;
  unit_price_inr: number;
  quantity: number;
  line_total_inr: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  email: string;
  phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  status: "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled";
  payment_method: "razorpay" | "whatsapp_concierge";
  payment_mode: string;
  subtotal_inr: number;
  shipping_inr: number;
  total_inr: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  items: OrderItem[];
  created_at: string;
}

export interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  inquiry_type: "concierge" | "wedding_gifting" | "corporate_bulk" | "retail";
  quantity_estimate: string;
  message: string;
  status: "new" | "in_review" | "responded";
  created_at: string;
}

export interface AdminAnalytics {
  paid_revenue_inr: number;
  total_orders: number;
  pending_orders: number;
  active_products: number;
  low_stock_variants: number;
  open_inquiries: number;
}

