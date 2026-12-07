"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CardProduct } from "@/lib/catalog";
import { effectivePrice } from "@/lib/format";

export type CartLine = {
  key: string; productId: number; slug: string; name: string; image: string;
  unitPrice: number; quantity: number; size?: string; color?: string; maxStock: number;
};

type StoreInfo = { whatsapp: string; phone: string; currency: string; freeOver: number; flatRate: number };

type Ctx = {
  ready: boolean;
  info: StoreInfo;
  cart: CartLine[];
  cartCount: number;
  cartTotal: number;
  addToCart: (p: CardProduct, opts?: { size?: string; color?: string; quantity?: number; silent?: boolean }) => boolean;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  wishlist: number[];
  toggleWish: (id: number, name?: string) => void;
  recent: number[];
  pushRecent: (id: number) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  quickView: CardProduct | null;
  setQuickView: (p: CardProduct | null) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  toast: { id: number; text: string } | null;
  notify: (text: string) => void;
  cartPulse: number;
};

const StoreCtx = createContext<Ctx | null>(null);
export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
};

function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(key); if (raw) setValue(JSON.parse(raw)); } catch { /* ignore */ }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready) try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  }, [key, value, ready]);
  return [value, setValue, ready] as const;
}

export function StoreProvider({ info, children }: { info: StoreInfo; children: React.ReactNode }) {
  const [cart, setCart, ready] = useStored<CartLine[]>("kc-cart", []);
  const [wishlist, setWishlist] = useStored<number[]>("kc-wish", []);
  const [recent, setRecent] = useStored<number[]>("kc-recent", []);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickView, setQuickView] = useState<CardProduct | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<Ctx["toast"]>(null);
  const [cartPulse, setCartPulse] = useState(0);

  const notify = useCallback((text: string) => setToast({ id: Date.now(), text }), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const addToCart: Ctx["addToCart"] = useCallback((p, opts = {}) => {
    if (p.stock <= 0) { notify(`${p.name} is out of stock`); return false; }
    const key = `${p.id}|${opts.size || ""}|${opts.color || ""}`;
    const inCart = cart.filter(l => l.productId === p.id).reduce((s, l) => s + l.quantity, 0);
    const allowed = Math.max(0, Math.min(opts.quantity ?? 1, p.stock - inCart));
    if (allowed <= 0) { notify(`Only ${p.stock} of ${p.name} available`); return false; }
    const existing = cart.find(l => l.key === key);
    setCart(existing
      ? cart.map(l => l.key === key ? { ...l, quantity: l.quantity + allowed, unitPrice: effectivePrice(p), maxStock: p.stock } : l)
      : [...cart, {
          key, productId: p.id, slug: p.slug, name: p.name, image: p.images[0] || "", unitPrice: effectivePrice(p),
          quantity: allowed, size: opts.size, color: opts.color, maxStock: p.stock,
        }]);
    setCartPulse(n => n + 1);
    if (!opts.silent) notify(`${p.name} added to your bag`);
    return true;
  }, [cart, notify, setCart]);

  const setQty = useCallback((key: string, qty: number) => {
    setCart(prev => prev.flatMap(l => {
      if (l.key !== key) return [l];
      const q = Math.min(Math.max(0, qty), l.maxStock || 99);
      return q === 0 ? [] : [{ ...l, quantity: q }];
    }));
  }, [setCart]);

  const removeLine = useCallback((key: string) => setCart(prev => prev.filter(l => l.key !== key)), [setCart]);
  const clearCart = useCallback(() => setCart([]), [setCart]);

  const toggleWish = useCallback((id: number, name?: string) => {
    const has = wishlist.includes(id);
    setWishlist(has ? wishlist.filter(x => x !== id) : [id, ...wishlist]);
    notify(has ? "Removed from wishlist" : `${name || "Piece"} saved to wishlist`);
  }, [wishlist, notify, setWishlist]);

  const pushRecent = useCallback((id: number) => {
    setRecent(prev => [id, ...prev.filter(x => x !== id)].slice(0, 12));
  }, [setRecent]);

  const value = useMemo<Ctx>(() => ({
    ready, info, cart,
    cartCount: cart.reduce((s, l) => s + l.quantity, 0),
    cartTotal: cart.reduce((s, l) => s + l.quantity * l.unitPrice, 0),
    addToCart, setQty, removeLine, clearCart, wishlist, toggleWish, recent, pushRecent,
    cartOpen, setCartOpen, quickView, setQuickView, searchOpen, setSearchOpen, toast, notify, cartPulse,
  }), [ready, info, cart, addToCart, setQty, removeLine, clearCart, wishlist, toggleWish, recent, pushRecent, cartOpen, quickView, searchOpen, toast, notify, cartPulse]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
