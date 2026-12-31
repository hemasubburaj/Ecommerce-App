import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api, { errMsg, img, inr } from '../api';
import { useApp } from '../ctx';
import { Spinner, useMeta } from '../components';

const STEPS = ['pending', 'confirmed', 'shipped', 'delivered'];
const Tracker = ({ o }) => {
  if (['cancelled', 'returned'].includes(o.status)) return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">This order was {o.status}.</p>;
  const at = STEPS.indexOf(o.status);
  return <ol className="flex gap-1 text-xs">{STEPS.map((s, i) => <li key={s} className="flex-1"><div className={`h-1.5 rounded-full ${i <= at ? 'bg-maroon' : 'bg-stone-200'}`} /><p className={`mt-1 capitalize ${i <= at ? 'font-semibold text-maroon' : 'text-stone-400'}`}>{s}</p></li>)}</ol>;
};

export default function Track() {
  useMeta('Track your order'); const nav = useNavigate(); const { notify } = useApp();
  const [f, setF] = useState({ code: '', phone: '' }); const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault();
    if (f.code.replace(/[^a-f0-9]/gi, '').length < 8) return notify('Enter your order number (8 letters/numbers)', 'err');
    if (!/^\d{10}$/.test(f.phone)) return notify('Enter the 10-digit mobile number used for the order', 'err');
    setBusy(true); try { const r = await api.post('/orders/track', f); nav(`/order/${r.data.id}`, { state: { phone: f.phone } }); } catch (x) { notify(errMsg(x), 'err'); } setBusy(false);
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12"><form onSubmit={go} className="card space-y-4 p-6"><h1 className="text-3xl text-maroon">Track your order</h1><p className="text-sm text-stone-500">No login needed. Use the order number from your confirmation and the mobile number you gave at checkout.</p>
      <label className="block text-sm"><span className="mb-1 block font-medium">Order number</span><input className="input uppercase" placeholder="e.g. 1A2B3C4D" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium">Mobile number</span><input className="input" inputMode="numeric" maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
      <button disabled={busy} className="btn btn-primary w-full">{busy ? 'Searching…' : 'Track order'}</button></form></div>
  );
}

export function OrderDetail() {
  const { id } = useParams(); const loc = useLocation(); const [sp] = useSearchParams(); const { user } = useApp(); useMeta('Order details');
  const [phone, setPhone] = useState((loc.state && loc.state.phone) || sessionStorage.getItem('op:' + id) || '');
  const [o, setO] = useState(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const load = async (ph) => { setBusy(true); setErr(''); try { const r = await api.get('/orders/' + id, { params: { phone: ph } }); if (ph) sessionStorage.setItem('op:' + id, ph); setO(r.data); } catch (x) { setErr(errMsg(x)); } setBusy(false); };
  useEffect(() => { if (phone || (user && user.role === 'admin')) load(phone); }, [id]); // eslint-disable-line
  if (busy && !o) return <Spinner />;
  if (!o) return (
    <div className="mx-auto max-w-md px-4 py-12"><form onSubmit={(e) => { e.preventDefault(); if (!/^\d{10}$/.test(phone)) return setErr('Enter the 10-digit mobile number used for this order'); load(phone); }} className="card space-y-4 p-6"><h1 className="text-2xl text-maroon">Confirm your mobile number</h1>
      <input className="input" inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} />{err && <p className="text-sm text-red-600">{err}</p>}<button className="btn btn-primary w-full">View order</button><Link to="/track" className="block text-center text-sm text-maroon">Use order number instead</Link></form></div>
  );
  return <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
    {sp.get('placed') && <div className="mb-5 rounded-2xl bg-gold-soft p-5 text-center"><h1 className="text-2xl text-maroon">Thank you! Your order is placed.</h1><p className="mt-1 text-sm text-stone-600">Save your order number <b className="font-mono">#{o._id.slice(-8).toUpperCase()}</b> and your mobile number to track this order.</p></div>}
    <div className="card space-y-5 p-5"><div className="flex flex-wrap justify-between gap-2"><div><p className="text-xs text-stone-500">Order</p><p className="font-mono text-sm">#{o._id.slice(-8).toUpperCase()}</p></div><div className="text-right text-sm"><p className="capitalize">Status: <b>{o.status}</b></p><p className="capitalize">Payment: {o.payment.method === 'cod' ? 'Cash on delivery' : 'Online'} · {o.payment.status}</p></div></div>
      <Tracker o={o} />{o.tracking && <p className="text-sm">Tracking ID: <b>{o.tracking}</b></p>}
      <div className="divide-y">{o.items.map((i, k) => <div key={k} className="flex items-center gap-3 py-2 text-sm"><img src={img(i.image)} alt="" className="h-14 w-14 rounded-lg object-cover" /><span className="flex-1">{i.name}{i.variantLabel && ` (${i.variantLabel})`} × {i.qty}</span><b>{inr(i.price * i.qty)}</b></div>)}</div>
      <dl className="space-y-1 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(o.subtotal)}</dd></div>{o.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>−{inr(o.discount)}</dd></div>}<div className="flex justify-between"><dt>Shipping</dt><dd>{o.shipping ? inr(o.shipping) : 'Free'}</dd></div><div className="flex justify-between border-t pt-2 text-base font-semibold"><dt>Total</dt><dd>{inr(o.total)}</dd></div></dl>
      <div className="text-sm text-stone-600"><p className="font-semibold text-stone-800">Delivering to</p>{o.address.name}, {o.address.line1}, {o.address.city}, {o.address.state} {o.address.pincode} · {o.address.phone}</div>
      <Link to="/" className="text-sm font-semibold text-maroon">← Continue shopping</Link></div></div>;
}
