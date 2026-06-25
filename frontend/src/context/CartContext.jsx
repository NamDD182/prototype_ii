import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CART_KEY = 'pii_cart';
const CART_TTL = 15 * 60 * 1000;

const CartContext = createContext(null);

export function CartProvider({ children, getProduct = () => null }) {
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const { items, savedAt } = JSON.parse(raw);
      if (Date.now() - savedAt > CART_TTL) { localStorage.removeItem(CART_KEY); return []; }
      return items || [];
    } catch { return []; }
  });
  const [isOpen, setOpen] = useState(false);
  const [view, setView] = useState('list');

  // Filter sold-out items whenever getProduct or cart changes
  const filteredCart = useMemo(() => {
    return cart.filter((x) => {
      const p = getProduct(x.id);
      if (!p) return false;
      if (p.soldOut) return false;
      if (p.soldOutSizes && p.soldOutSizes.includes(x.size)) return false;
      return true;
    });
  }, [cart, getProduct]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify({ items: cart, savedAt: Date.now() }));
  }, [cart]);

  function addItem(id, size) {
    const p = getProduct(id);
    if (!p || p.soldOut) return;
    if (p.soldOutSizes && p.soldOutSizes.includes(size)) return;
    setCart((prev) => {
      const next = prev.map((x) => ({ ...x }));
      const i = next.findIndex((x) => x.id === id && x.size === size);
      if (i >= 0) next[i].qty += 1;
      else next.unshift({ id, size, qty: 1 });
      return next;
    });
    setView('list');
    setOpen(true);
  }

  function changeQty(id, size, delta) {
    setCart((prev) =>
      prev
        .map((x) => (x.id === id && x.size === size ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0)
    );
  }

  function removeItem(id, size) {
    setCart((prev) => prev.filter((x) => !(x.id === id && x.size === size)));
  }

  const openCart = () => { setView('list'); setOpen(true); };
  const closeCart = () => setOpen(false);
  const finishOrder = () => { setCart([]); setOpen(false); setView('list'); };

  const count = useMemo(() => filteredCart.reduce((a, x) => a + x.qty, 0), [filteredCart]);
  const subtotal = useMemo(
    () => filteredCart.reduce((a, x) => a + (getProduct(x.id)?.price ?? 0) * x.qty, 0),
    [filteredCart, getProduct]
  );

  const value = {
    cart: filteredCart, count, subtotal, isOpen, view,
    addItem, changeQty, removeItem,
    openCart, closeCart, finishOrder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
