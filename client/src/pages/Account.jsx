import { useEffect, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import api, { errMsg, img, inr } from '../api';
import { useApp } from '../ctx';
import { Empty, Grid, Spinner, useMeta } from '../components';

const STEPS = ['pending', 'confirmed', 'shipped', 'delivered'];
const Tracker = ({ o }) => {
  if (['cancelled', 'returned'].includes(o.status)) return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">This order was {o.status}.</p>;
  const at = STEPS.indexOf(o.status);
  return <ol className="flex gap-1 text-xs">{STEPS.map((s, i) => <li key={s} className="flex-1"><div className={`h-1.5 rounded-full ${i <= at ? 'bg-maroon' : 'bg-stone-200'}`} /><p className={`mt-1 capitalize ${i <= at ? 'font-semibold text-maroon' : 'text-stone-400'}`}>{s}</p></li>)}</ol>;
};

export function OrderDetail() {
  const { id } = useParams(); const [sp] = useSearchParams(); const [o, setO] = useState(null); const [err, setErr] = useState(false); useMeta('Order details');
  useEffect(() => { api.get('/orders/' + id).then((r) => setO(r.data)).catch(() => setErr(true)); }, [id]);
  if (err) return <Empty title="Order not found"><Link to="/account" className="btn btn-primary">My account</Link></Empty>; if (!o) return <Spinner />;
  return <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
    {sp.get('placed') && <div className="mb-5 rounded-2xl bg-gold-soft p-5 text-center"><h1 className="text-2xl text-maroon">Thank you! Your order is placed.</h1><p className="text-sm text-stone-600">A confirmation was recorded for {o.email}.</p></div>}
    <div className="card space-y-5 p-5"><div className="flex flex-wrap justify-between gap-2"><div><p className="text-xs text-stone-500">Order</p><p className="font-mono text-sm">#{o._id.slice(-8).toUpperCase()}</p></div><div className="text-right text-sm"><p className="capitalize">Status: <b>{o.status}</b></p><p className="capitalize">Payment: {o.payment.method === 'cod' ? 'Cash on delivery' : 'Online'} · {o.payment.status}</p></div></div>
      <Tracker o={o} />{o.tracking && <p className="text-sm">Tracking ID: <b>{o.tracking}</b></p>}
      <div className="divide-y">{o.items.map((i, k) => <div key={k} className="flex items-center gap-3 py-2 text-sm"><img src={img(i.image)} alt="" className="h-14 w-14 rounded-lg object-cover" /><span className="flex-1">{i.name}{i.variantLabel && ` (${i.variantLabel})`} × {i.qty}</span><b>{inr(i.price * i.qty)}</b></div>)}</div>
      <dl className="space-y-1 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(o.subtotal)}</dd></div>{o.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>−{inr(o.discount)}</dd></div>}<div className="flex justify-between"><dt>Shipping</dt><dd>{o.shipping ? inr(o.shipping) : 'Free'}</dd></div><div className="flex justify-between border-t pt-2 text-base font-semibold"><dt>Total</dt><dd>{inr(o.total)}</dd></div></dl>
      <div className="text-sm text-stone-600"><p className="font-semibold text-stone-800">Delivering to</p>{o.address.name}, {o.address.line1}, {o.address.city}, {o.address.state} {o.address.pincode} · {o.address.phone}</div>
      <Link to="/account?tab=orders" className="text-sm font-semibold text-maroon">← All orders</Link></div></div>;
}

export default function Account() {
  const { user, ready, setUser, logout, notify } = useApp(); const [sp, setSp] = useSearchParams(); const tab = sp.get('tab') || 'orders'; useMeta('My account');
  const [orders, setOrders] = useState(null); const [wl, setWl] = useState(null); const [prof, setProf] = useState({ name: '', phone: '' }); const [addr, setAddr] = useState({ name: '', phone: '', line1: '', city: '', state: '', pincode: '' });
  useEffect(() => { if (!user) return; setProf({ name: user.name, phone: user.phone || '' }); api.get('/orders/mine').then((r) => setOrders(r.data)); api.get('/wishlist').then((r) => setWl(r.data)); }, [user?._id]); // eslint-disable-line
  useEffect(() => { if (tab === 'wishlist' && user) api.get('/wishlist').then((r) => setWl(r.data)); }, [tab]); // eslint-disable-line
  if (!ready) return <Spinner />; if (!user) return <Navigate to="/login" state={{ from: '/account' }} replace />;
  const save = async (body, msg) => { try { const r = await api.put('/auth/me', body); setUser(r.data); notify(msg); return true; } catch (e) { notify(errMsg(e), 'err'); } };
  const addAddr = async (e) => { e.preventDefault(); if (!addr.name || !addr.line1 || !addr.city || !/^\d{6}$/.test(addr.pincode) || !/^[6-9]\d{9}$/.test(addr.phone)) return notify('Fill every field with a valid phone and 6-digit pincode', 'err'); if (await save({ addresses: [...(user.addresses || []), addr] }, 'Address saved')) setAddr({ name: '', phone: '', line1: '', city: '', state: '', pincode: '' }); };
  const recent = JSON.parse(localStorage.getItem('recent') || '[]');
  const tabs = [['orders', 'Orders'], ['wishlist', 'Wishlist'], ['profile', 'Profile'], ['addresses', 'Addresses'], ['recent', 'Recently viewed']];
  return <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl text-maroon">Hello, {user.name.split(' ')[0]}</h1><div className="flex gap-2">{user.role === 'admin' && <Link to="/admin" className="btn btn-gold">Admin panel</Link>}<button onClick={logout} className="btn btn-outline">Log out</button></div></div>
    <div className="no-scrollbar mb-6 flex gap-5 overflow-x-auto border-b">{tabs.map(([k, l]) => <button key={k} onClick={() => setSp({ tab: k })} className={`-mb-px whitespace-nowrap border-b-2 py-3 text-sm font-medium ${tab === k ? 'border-maroon text-maroon' : 'border-transparent text-stone-500'}`}>{l}</button>)}</div>
    {tab === 'orders' && (!orders ? <Spinner /> : !orders.length ? <Empty title="No orders yet"><Link to="/shop" className="btn btn-primary">Start shopping</Link></Empty> : <div className="space-y-3">{orders.map((o) => <Link key={o._id} to={`/order/${o._id}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 hover:border-gold"><div><p className="font-mono text-sm">#{o._id.slice(-8).toUpperCase()}</p><p className="text-xs text-stone-500">{new Date(o.createdAt).toLocaleDateString('en-IN')} · {o.items.length} item(s)</p></div><span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold capitalize text-maroon">{o.status}</span><b>{inr(o.total)}</b></Link>)}</div>)}
    {tab === 'wishlist' && (!wl ? <Spinner /> : wl.length ? <Grid items={wl} /> : <Empty title="Your wishlist is empty" text="Tap the heart on any product to save it."><Link to="/shop" className="btn btn-primary">Browse products</Link></Empty>)}
    {tab === 'profile' && <form className="card max-w-md space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); if (prof.name.trim().length < 2) return notify('Enter your name', 'err'); save(prof, 'Profile updated'); }}><label className="block text-sm">Name<input className="input mt-1" value={prof.name} onChange={(e) => setProf({ ...prof, name: e.target.value })} /></label><label className="block text-sm">Mobile<input className="input mt-1" value={prof.phone} onChange={(e) => setProf({ ...prof, phone: e.target.value })} /></label><p className="text-sm text-stone-500">{user.email}</p><button className="btn btn-primary">Save changes</button></form>}
    {tab === 'addresses' && <div className="grid gap-6 md:grid-cols-2"><div className="space-y-3">{!user.addresses?.length && <p className="text-stone-500">No saved addresses.</p>}{user.addresses?.map((a) => <div key={a._id} className="card flex justify-between gap-3 p-4 text-sm"><div><b>{a.name}</b><br />{a.line1}, {a.city} {a.state} {a.pincode}<br />{a.phone}</div><button className="text-red-600" onClick={() => save({ addresses: user.addresses.filter((x) => x._id !== a._id) }, 'Address removed')}>Remove</button></div>)}</div>
      <form onSubmit={addAddr} className="card space-y-2 p-4"><p className="font-semibold">Add address</p>{[['name', 'Name'], ['phone', 'Mobile'], ['line1', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']].map(([k, l]) => <input key={k} className="input" placeholder={l} value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} />)}<button className="btn btn-primary">Save address</button></form></div>}
    {tab === 'recent' && (recent.length ? <Grid items={recent} /> : <Empty title="Nothing viewed yet" />)}
  </div>;
}

export function Policy({ about }) {
  const { key } = useParams(); const { settings: s } = useApp();
  const map = { shipping: ['Shipping policy', s.policyShipping], privacy: ['Privacy policy', s.policyPrivacy], refund: ['Refund policy', s.policyRefund], terms: ['Terms & conditions', s.policyTerms] };
  const [t, body] = about ? [s.aboutTitle || 'About us', s.aboutText] : map[key] || ['Page not found', '']; useMeta(t);
  return <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14"><h1 className="mb-4 text-3xl text-maroon">{t}</h1><p className="whitespace-pre-line leading-7 text-stone-700">{body || 'This page has not been written yet.'}</p></div>;
}
