import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg, inr } from '../api';
import { useApp, toItems } from '../ctx';
import { Empty, useMeta } from '../components';
import { useQuote } from './Cart';

const loadRzp = () => new Promise((ok) => { if (window.Razorpay) return ok(true); const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = () => ok(true); s.onerror = () => ok(false); document.body.appendChild(s); });
const STATES = ['Andhra Pradesh', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal', 'Other'];

export default function Checkout() {
  useMeta('Checkout');
  const { cart, user, ready, settings, coupon, clearCart, notify } = useApp(); const nav = useNavigate();
  const [ship, setShip] = useState('standard'); const { q, error } = useQuote(ship); const [pay, setPay] = useState('cod'); const [busy, setBusy] = useState(false); const [errs, setErrs] = useState({});
  const [f, setF] = useState({ name: '', phone: '', email: '', line1: '', line2: '', city: '', state: 'Tamil Nadu', pincode: '' });
  useEffect(() => { if (user) setF((x) => ({ ...x, name: x.name || user.name, phone: x.phone || user.phone || '', email: x.email || user.email })); }, [user]);
  useEffect(() => { if (settings.onlinePayments) setPay('online'); else if (settings.codEnabled === false) setPay(''); }, [settings.onlinePayments, settings.codEnabled]);
  if (!ready) return null;
  if (!cart.length) return <Empty title="Your cart is empty"><Link to="/shop" className="btn btn-primary">Continue shopping</Link></Empty>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const validate = () => { const e = {}; if (f.name.trim().length < 2) e.name = 'Enter the recipient name'; if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = 'Enter a valid 10-digit mobile number'; if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email'; if (!f.line1.trim()) e.line1 = 'Enter the address'; if (!f.city.trim()) e.city = 'Enter the city'; if (!/^\d{6}$/.test(f.pincode)) e.pincode = 'Enter a 6-digit pincode'; if (!pay) e.pay = 'Choose a payment method'; setErrs(e); return !Object.keys(e).length; };
  const place = async () => {
    if (!validate()) return notify('Please fix the highlighted fields', 'err'); setBusy(true);
    try {
      const { email, ...address } = f;
      const { data } = await api.post('/orders', { items: toItems(cart), coupon, shippingMethod: ship, address, email, paymentMethod: pay });
      if (pay === 'cod') { clearCart(); return nav(`/order/${data.order._id}?placed=1`, { state: { phone: f.phone } }); }
      if (!(await loadRzp())) throw new Error('Could not load the payment window. Check your connection.');
      new window.Razorpay({ key: data.rz.key, amount: data.rz.amount, currency: 'INR', name: settings.storeName, order_id: data.rz.id, prefill: { name: f.name, email, contact: f.phone },
        theme: { color: '#58152F' },
        handler: async (resp) => { try { await api.post(`/orders/${data.order._id}/verify`, resp); clearCart(); nav(`/order/${data.order._id}?placed=1`, { state: { phone: f.phone } }); } catch (e) { notify(errMsg(e), 'err'); nav(`/order/${data.order._id}`, { state: { phone: f.phone } }); } },
        modal: { ondismiss: () => { setBusy(false); notify('Payment not completed. Your order is saved as pending.', 'err'); } } }).open();
    } catch (e) { notify(e.response ? errMsg(e) : e.message, 'err'); setBusy(false); }
  };
  const Fld = ({ k, label, ...r }) => <label className="block text-sm"><span className="mb-1 block font-medium">{label}</span><input className={`input ${errs[k] ? '!border-red-500' : ''}`} value={f[k]} onChange={set(k)} {...r} />{errs[k] && <span className="text-xs text-red-600">{errs[k]}</span>}</label>;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12"><h1 className="mb-6 text-3xl text-maroon">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {user?.addresses?.length > 0 && <div className="card p-4"><p className="mb-2 text-sm font-semibold">Saved addresses</p><div className="flex flex-wrap gap-2">{user.addresses.map((a) => <button key={a._id} onClick={() => setF({ ...f, ...a })} className="rounded-lg border px-3 py-2 text-left text-xs hover:border-maroon"><b>{a.name}</b><br />{a.line1}, {a.city} {a.pincode}</button>)}</div></div>}
          <section className="card space-y-3 p-5"><h2 className="text-xl text-maroon">Delivery details</h2>
            <div className="grid gap-3 sm:grid-cols-2">{Fld({k:"name",label:"Full name",autoComplete:"name"})}{Fld({k:"phone",label:"Mobile number",inputMode:"numeric",maxLength:10,autoComplete:"tel"})}<div className="sm:col-span-2">{Fld({k:"email",label:"Email",type:"email",autoComplete:"email"})}</div><div className="sm:col-span-2">{Fld({k:"line1",label:"Address",autoComplete:"address-line1"})}</div><div className="sm:col-span-2">{Fld({k:"line2",label:"Landmark (optional)"})}</div>{Fld({k:"city",label:"City"})}<label className="block text-sm"><span className="mb-1 block font-medium">State</span><select className="input" value={f.state} onChange={set('state')}>{STATES.map((s) => <option key={s}>{s}</option>)}</select></label>{Fld({k:"pincode",label:"Pincode",inputMode:"numeric",maxLength:6})}</div></section>
          <section className="card p-5"><h2 className="mb-3 text-xl text-maroon">Shipping method</h2>{[['standard', 'Standard delivery', q && q.shipping === 0 && ship === 'standard' ? 'Free' : inr(settings.shippingFee)], ['express', 'Express delivery', inr(settings.expressFee)]].map(([v, l, p]) => <label key={v} className="flex items-center justify-between border-b py-2.5 last:border-0"><span className="flex items-center gap-2"><input type="radio" checked={ship === v} onChange={() => setShip(v)} />{l}</span><span className="text-sm text-stone-600">{p}</span></label>)}</section>
          <section className="card p-5"><h2 className="mb-3 text-xl text-maroon">Payment</h2>
            {settings.onlinePayments ? <label className="flex items-start gap-2 border-b py-2.5"><input type="radio" className="mt-1" checked={pay === 'online'} onChange={() => setPay('online')} /><span>Pay online<span className="block text-xs text-stone-500">UPI, credit / debit cards, net banking via Razorpay. Card details never touch our servers.</span></span></label> : <p className="border-b py-2.5 text-sm text-stone-500">Online payments (UPI, cards, net banking) are not enabled yet.</p>}
            {settings.codEnabled !== false && <label className="flex items-center gap-2 py-2.5"><input type="radio" checked={pay === 'cod'} onChange={() => setPay('cod')} />Cash on delivery</label>}{errs.pay && <p className="text-xs text-red-600">{errs.pay}</p>}</section>
        </div>
        <aside className="card h-fit space-y-3 p-5"><h2 className="text-xl text-maroon">Order summary</h2>
          {cart.map((i) => <div key={i.key} className="flex justify-between gap-3 text-sm"><span className="line-clamp-1">{i.name}{i.variantLabel && ` (${i.variantLabel})`} × {i.qty}</span><span>{inr(i.price * i.qty)}</span></div>)}
          {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
          {q && <dl className="space-y-2 border-t pt-3 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(q.subtotal)}</dd></div>{q.discount > 0 && <div className="flex justify-between text-green-700"><dt>Discount ({q.coupon})</dt><dd>−{inr(q.discount)}</dd></div>}<div className="flex justify-between"><dt>Shipping</dt><dd>{q.shipping ? inr(q.shipping) : 'Free'}</dd></div><div className="flex justify-between border-t pt-3 text-lg font-semibold"><dt>Total</dt><dd className="text-maroon">{inr(q.total)}</dd></div></dl>}
          <button disabled={busy || !q} onClick={place} className="btn btn-primary w-full">{busy ? 'Processing…' : pay === 'online' ? 'Pay securely' : 'Place order'}</button>
          <Link to="/cart" className="block text-center text-sm text-maroon">Edit cart</Link></aside>
      </div></div>
  );
}
