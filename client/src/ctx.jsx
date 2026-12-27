import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from './api';
const C = createContext();
export const useApp = () => useContext(C);
export const toItems = (cart) => cart.map((i) => (i.comboId ? { combo: i.comboId, picks: i.picks, qty: i.qty } : { product: i.id, variant: i.variantId, qty: i.qty }));
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export function AppProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState(() => ls('cart', []));
  const [coupon, setCoupon] = useState(() => localStorage.getItem('coupon') || '');
  const [wish, setWish] = useState(() => ls('wish', []));
  const [toast, setToast] = useState(null);
  const notify = useCallback((msg, type = 'ok') => { setToast({ msg, type }); clearTimeout(window.__t); window.__t = setTimeout(() => setToast(null), 2600); }, []);

  useEffect(() => {
    api.get('/settings').then((r) => setSettings(r.data)).catch(() => {});
    if (!sessionStorage.getItem('token')) return setReady(true);
    api.get('/auth/me').then((r) => { setUser(r.data);  }).catch(() => sessionStorage.removeItem('token')).finally(() => setReady(true));
  }, []);
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('coupon', coupon), [coupon]);

  const login = ({ token, user }) => { sessionStorage.setItem('token', token); setUser(user);  };
  const logout = () => { sessionStorage.removeItem('token'); setUser(null); };

  const add = (p, qty = 1, variant = null) => {
    const avail = variant ? variant.stock : p.stock;
    if (p.variants?.length && !variant) return notify('Choose an option first', 'err');
    if (avail <= 0) return notify('This item is out of stock', 'err');
    const key = p._id + (variant?._id || '');
    setCart((c) => {
      const ex = c.find((i) => i.key === key);
      if (ex) return c.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, avail), max: avail } : i));
      return [...c, { key, id: p._id, name: p.name, slug: p.slug, image: p.images?.[0], brand: p.brand?.name, price: variant?.price || p.price, mrp: p.mrp, variantId: variant?._id, variantLabel: variant?.label, qty: Math.min(qty, avail), max: avail }];
    });
    notify('Added to cart');
  };
  const addCombo = (c, picks) => {
    const sum = picks.reduce((a, p) => a + p.price, 0), mrp = picks.reduce((a, p) => a + Math.max(p.mrp, p.price), 0);
    const off = c.discountType === 'percent' ? Math.round(sum * c.discountValue) / 100 : c.discountValue;
    const price = Math.max(0, Math.round((sum - Math.min(off, sum)) * 100) / 100), max = Math.min(...picks.map((p) => p.stock));
    if (max <= 0) return notify('One of the items is out of stock', 'err');
    const key = 'combo:' + c._id + ':' + picks.map((p) => p._id).join(',');
    setCart((cc) => { const ex = cc.find((i) => i.key === key); if (ex) return cc.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + 1, max), max } : i)); return [...cc, { key, comboId: c._id, picks: picks.map((p) => p._id), name: c.title, image: c.image || picks[0].images?.[0], brand: 'Combo', variantLabel: picks.map((p) => p.name).join(' + '), price, mrp, qty: 1, max }]; });
    notify('Combo added to cart');
  };
  const setQty = (key, qty) => setCart((c) => c.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, i.max || 99)) } : i)));
  const remove = (key) => setCart((c) => c.filter((i) => i.key !== key));
  const clearCart = () => { setCart([]); setCoupon(''); };
  const toggleWish = async (id) => {
    // wish-local: wishlist lives in this browser, no login needed
    const k = String(id); setWish((w) => { const n = w.includes(k) ? w.filter((x) => x !== k) : [...w, k]; localStorage.setItem('wish', JSON.stringify(n)); return n; });
  };
  const cartCount = cart.reduce((a, i) => a + i.qty, 0);
  return <C.Provider value={{ settings, user, setUser, ready, cart, add, addCombo, setQty, remove, clearCart, cartCount, coupon, setCoupon, wish, toggleWish, login, logout, notify }}>
    {children}
    {toast && <div role="status" className={`fixed bottom-20 left-1/2 z-[100] -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-medium text-white shadow-lg ${toast.type === 'err' ? 'bg-red-600' : 'bg-stone-900'}`}>{toast.msg}</div>}
  </C.Provider>;
}
