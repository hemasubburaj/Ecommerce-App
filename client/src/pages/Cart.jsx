import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import api, { errMsg, img, inr } from '../api';
import { useApp, toItems } from '../ctx';
import { Empty, ProductCard, useMeta } from '../components';

export function useQuote(shippingMethod = 'standard') {
  const { cart, coupon, setCoupon } = useApp(); const [q, setQ] = useState(null); const [error, setError] = useState('');
  const body = JSON.stringify({ items: toItems(cart), coupon, shippingMethod });
  useEffect(() => {
    if (!cart.length) return setQ(null); let live = true;
    api.post('/orders/quote', JSON.parse(body)).then((r) => { if (live) { setQ(r.data); setError(''); } }).catch((e) => { if (!live) return; setError(errMsg(e)); if (/coupon/i.test(errMsg(e))) setCoupon(''); });
    return () => { live = false; };
  }, [body]); // eslint-disable-line
  return { q, error };
}

export default function Cart() {
  useMeta('Shopping cart');
  const { cart, setQty, remove, coupon, setCoupon, notify } = useApp(); const [code, setCode] = useState(''); const { q, error } = useQuote(); const [rec, setRec] = useState([]);
  useEffect(() => { api.get('/products', { params: { tag: 'bestseller', limit: 4 } }).then((r) => setRec(r.data.items.filter((p) => !cart.some((c) => c.id === p._id)))); }, []); // eslint-disable-line
  if (!cart.length) return <Empty title="Your cart is empty" text="Add something you like and it will show up here."><Link to="/shop" className="btn btn-primary">Start shopping</Link></Empty>;
  const apply = async () => { if (!code.trim()) return; try { const r = await api.post('/orders/quote', { items: toItems(cart), coupon: code }); setCoupon(r.data.coupon); setCode(''); notify('Coupon applied'); } catch (e) { notify(errMsg(e), 'err'); } };
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12"><h1 className="mb-6 text-3xl text-maroon">Shopping cart</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">{cart.map((i) => (
          <div key={i.key} className="card flex gap-4 p-3">
            <Link to={(i.comboId ? `/combo/${i.comboId}` : `/product/${i.slug}`)}><img src={img(i.image)} alt="" className="h-24 w-24 rounded-xl object-cover" /></Link>
            <div className="flex flex-1 flex-col"><Link to={(i.comboId ? `/combo/${i.comboId}` : `/product/${i.slug}`)} className="font-medium hover:text-maroon">{i.name}</Link><p className="text-xs text-stone-500">{i.brand}{i.variantLabel && ` · ${i.variantLabel}`}</p>
              <div className="mt-auto flex items-center justify-between pt-2"><div className="flex items-center rounded-full border"><button aria-label="Decrease" className="p-2" onClick={() => setQty(i.key, i.qty - 1)}><Minus size={14} /></button><span className="w-7 text-center text-sm">{i.qty}</span><button aria-label="Increase" className="p-2" onClick={() => setQty(i.key, i.qty + 1)}><Plus size={14} /></button></div><b className="text-maroon">{inr(i.price * i.qty)}</b></div></div>
            <button onClick={() => remove(i.key)} aria-label="Remove" className="self-start p-1 text-stone-400 hover:text-red-600"><Trash2 size={18} /></button>
          </div>))}
          <Link to="/shop" className="inline-block text-sm font-semibold text-maroon">← Continue shopping</Link></div>
        <aside className="card h-fit space-y-4 p-5"><h2 className="text-xl text-maroon">Order summary</h2>
          {coupon ? <div className="flex items-center justify-between rounded-lg bg-gold-soft px-3 py-2 text-sm"><span>Coupon <b>{coupon}</b></span><button className="text-maroon" onClick={() => setCoupon('')}>Remove</button></div> : <div className="flex gap-2"><input className="input" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /><button className="btn btn-outline" onClick={apply}>Apply</button></div>}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {q && <dl className="space-y-2 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(q.subtotal)}</dd></div>{q.mrpTotal > q.subtotal && <div className="flex justify-between text-green-700"><dt>You save on MRP</dt><dd>{inr(q.mrpTotal - q.subtotal)}</dd></div>}{q.discount > 0 && <div className="flex justify-between text-green-700"><dt>Coupon discount</dt><dd>−{inr(q.discount)}</dd></div>}<div className="flex justify-between"><dt>Shipping</dt><dd>{q.shipping ? inr(q.shipping) : 'Free'}</dd></div><div className="flex justify-between border-t pt-3 text-lg font-semibold"><dt>Total</dt><dd className="text-maroon">{inr(q.total)}</dd></div></dl>}
          <Link to="/checkout" className={`btn btn-primary w-full ${error && !q ? 'pointer-events-none opacity-50' : ''}`}>Proceed to checkout</Link>
        </aside></div>
      {rec.length > 0 && <section className="mt-12"><h2 className="mb-4 text-2xl text-maroon">You may also like</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{rec.map((p) => <ProductCard key={p._id} p={p} />)}</div></section>}
    </div>
  );
}
