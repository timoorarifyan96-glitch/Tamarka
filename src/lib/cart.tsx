import { createContext, useContext, useEffect, useState } from 'react';
import type { Product } from './types';

const STORAGE_KEY = 'bazarak-cart-v1';

interface CartItem {
  id: number | string;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  has: (id: number | string) => boolean;
  add: (p: Product) => void;
  remove: (id: number | string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (i) =>
              i &&
              (typeof i.id === 'number' || typeof i.id === 'string') &&
              typeof i.qty === 'number' &&
              i.qty > 0
          );
        }
      }
    } catch {
      // corrupted storage -> start fresh
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage unavailable (private mode) -> cart stays in memory
    }
  }, [items]);

  const value: CartContextValue = {
    items,
    count: items.length,
    has: (id) => items.some((i) => i.id === id),
    add: (p) =>
      setItems((prev) =>
        prev.some((i) => i.id === p.id) ? prev : [...prev, { id: p.id, qty: 1 }]
      ),
    remove: (id) => setItems((prev) => prev.filter((i) => i.id !== id)),
    clear: () => setItems([]),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
