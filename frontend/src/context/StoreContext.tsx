"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api } from "@/lib/api";
import type { AuthUser, CartItem, Product, ProductVariant } from "@/types/perfume";

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isBagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  addToCart: (product: Product, variant: ProductVariant, qty?: number) => void;
  updateQuantity: (variantId: number, qty: number) => void;
  removeFromCart: (variantId: number) => void;
  clearCart: () => void;

  wishlistIds: number[];
  toggleWishlist: (productId: number) => Promise<void>;
  isWishlisted: (productId: number) => boolean;

  user: AuthUser | null;
  token: string | null;
  authReady: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: {
    email: string;
    password: string;
    first_name: string;
    last_name?: string;
    phone?: string;
    city?: string;
  }) => Promise<AuthUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "nextora_cart_v1";
const WISHLIST_KEY = "nextora_wishlist_v1";
const TOKEN_KEY = "nextora_access_token_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isBagOpen, setBagOpen] = useState(false);

  // Hydrate client state safely after mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch {
      // ignore corrupted storage
    }

    try {
      const savedWish = localStorage.getItem(WISHLIST_KEY);
      if (savedWish) setWishlistIds(JSON.parse(savedWish));
    } catch {
      // ignore
    }

    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (savedToken) {
      setToken(savedToken);
      Promise.all([api.me(savedToken), api.getWishlist(savedToken)])
        .then(([me, wishItems]) => {
          setUser(me);
          setWishlistIds(wishItems.map((w) => w.product.id));
        })
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        })
        .finally(() => setAuthReady(true));
    } else {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  const addToCart = useCallback(
    (product: Product, variant: ProductVariant, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.variantId === variant.id);
        if (existing) {
          return prev.map((i) =>
            i.variantId === variant.id
              ? {
                  ...i,
                  quantity: Math.min(variant.stock_qty, i.quantity + qty),
                  maxStock: variant.stock_qty,
                }
              : i
          );
        }
        return [
          ...prev,
          {
            variantId: variant.id,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            subtitle: product.subtitle,
            volumeLabel: variant.volume_label,
            formatType: variant.format_type,
            sku: variant.sku,
            priceInr: variant.price_inr,
            quantity: Math.min(variant.stock_qty, qty),
            imageUrl: product.image_url,
            maxStock: variant.stock_qty,
          },
        ];
      });
      setBagOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((variantId: number, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((item) => item.variantId !== variantId);
      }
      return prev.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: Math.min(item.maxStock, qty) }
          : item
      );
    });
  }, []);

  const removeFromCart = useCallback((variantId: number) => {
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: number) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );

      if (token) {
        try {
          if (exists) {
            await api.removeFromWishlist(token, productId);
          } else {
            await api.addToWishlist(token, productId);
          }
        } catch {
          // revert on failure
          setWishlistIds((prev) =>
            exists ? [...prev, productId] : prev.filter((id) => id !== productId)
          );
        }
      }
    },
    [token, wishlistIds]
  );

  const isWishlisted = useCallback(
    (productId: number) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login({ email, password });
    localStorage.setItem(TOKEN_KEY, res.access);
    setToken(res.access);
    setUser(res.user);
    try {
      const wish = await api.getWishlist(res.access);
      setWishlistIds(wish.map((w) => w.product.id));
    } catch {
      // ignore
    }
    return res.user;
  }, []);

  const register = useCallback(
    async (payload: {
      email: string;
      password: string;
      first_name: string;
      last_name?: string;
      phone?: string;
      city?: string;
    }) => {
      const res = await api.register(payload);
      localStorage.setItem(TOKEN_KEY, res.access);
      setToken(res.access);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    const me = await api.me(token);
    setUser(me);
  }, [token]);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.priceInr * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      isBagOpen,
      setBagOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      user,
      token,
      authReady,
      login,
      register,
      logout,
      refreshUser,
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      isBagOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      user,
      token,
      authReady,
      login,
      register,
      logout,
      refreshUser,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}

