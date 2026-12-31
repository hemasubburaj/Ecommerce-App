import './showroom-components.css';
import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Wallet, ArrowUp, Package, Truck, Home as HomeIcon, Store, Heart, Menu, Search, ShoppingCart, Star, User, X, ChevronDown, MessageCircle, Loader2, Instagram, Facebook, Youtube, Phone, Mail, MapPin } from 'lucide-react';
import api, { disc, img, inr } from './api';
import { useApp } from './ctx';

export const Spinner = () => <div className="flex justify-center py-16"><Loader2 className="animate-spin text-maroon" /></div>;
export const Empty = ({ title, text, children }) => <div className="py-16 text-center"><h3 className="text-xl text-maroon">{title}</h3>{text && <p className="mt-2 text-stone-500">{text}</p>}<div className="mt-5">{children}</div></div>;
export const Stars = ({ value = 0, n }) => <span className="inline-flex items-center gap-0.5 text-masala" aria-label={`${value} out of 5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={14} fill={i <= Math.round(value) ? 'currentColor' : 'none'} />)}{n != null && <span className="ml-1 text-xs text-stone-500">({n})</span>}</span>;

export function useMeta(title, desc, image) {
  useEffect(() => {
    const set = (sel, attr, val, mk) => { if (val == null) return; let el = document.head.querySelector(sel); if (!el) { el = document.createElement(mk.tag); Object.entries(mk.attrs).forEach(([k, v]) => el.setAttribute(k, v)); document.head.appendChild(el); } el.setAttribute(attr, val); };
    if (title) document.title = title;
    set('meta[name=description]', 'content', desc, { tag: 'meta', attrs: { name: 'description' } });
    set('meta[property="og:title"]', 'content', title, { tag: 'meta', attrs: { property: 'og:title' } });
    set('meta[property="og:description"]', 'content', desc, { tag: 'meta', attrs: { property: 'og:description' } });
    set('meta[property="og:image"]', 'content', image ? img(image) : null, { tag: 'meta', attrs: { property: 'og:image' } });
    set('link[rel=canonical]', 'href', window.location.origin + window.location.pathname, { tag: 'link', attrs: { rel: 'canonical' } });
  }, [title, desc, image]);
}

export function ProductCard({ p }) {
  const { add, wish, toggleWish } = useApp(); const d = disc(p); const out = p.stock <= 0; const liked = wish.includes(String(p._id));
  const nav = useNavigate();
  return (
    <div className="group card luxury-product-frame flex h-full flex-col overflow-hidden transition hover:border-gold hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-stone-50">
        <Link to={`/product/${p.slug}`} aria-label={p.name}>
          <img src={img(p.images?.[0])} alt={p.name} loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${p.images?.[1] ? 'group-hover:opacity-0' : 'group-hover:scale-[1.06]'}`} />
          {p.images?.[1] && <img src={img(p.images[1])} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100" />}
        </Link>
        {d > 0 && <span className="absolute left-3 top-3 rounded-[3px] bg-maroon px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">{d}% off</span>}
        <button onClick={() => toggleWish(p._id)} aria-label="Toggle wishlist" className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-maroon shadow-sm ring-1 ring-black/5 transition hover:bg-maroon hover:text-white"><Heart size={16} fill={liked ? 'currentColor' : 'none'} /></button>
        <button disabled={out} onClick={() => (p.variants?.length ? nav(`/product/${p.slug}`) : add(p))} className="btn btn-primary absolute inset-x-3 bottom-3 translate-y-14 !py-2 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">{out ? 'Out of stock' : p.variants?.length ? 'Select option' : 'Quick add'}</button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{p.brand?.name || '\u00a0'}</p>
        <Link to={`/product/${p.slug}`} className="mt-1 line-clamp-2 min-h-[2.75rem] font-display text-[15px] font-semibold leading-snug text-stone-900 transition hover:text-maroon">{p.name}</Link>
        <div className="mt-1 h-5">{p.numReviews > 0 && <Stars value={p.rating} n={p.numReviews} />}</div>
        <div className="mt-1 flex items-baseline gap-2"><span className="font-display text-lg font-bold text-maroon">{inr(p.price)}</span>{p.mrp > p.price && <span className="text-xs text-stone-400 line-through">{inr(p.mrp)}</span>}</div>
        <p className={`text-xs ${out ? 'text-red-600' : p.stock <= 5 ? 'text-amber-600' : 'text-green-700'}`}>{out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</p>
        <div className="mt-3 flex gap-2 md:hidden"><button disabled={out} onClick={() => (p.variants?.length ? nav(`/product/${p.slug}`) : add(p))} className="btn btn-primary flex-1 !py-2">Add</button></div>
        <Link to={`/product/${p.slug}`} className="btn btn-outline mt-3 !py-1.5 max-md:hidden">View product</Link>
      </div>
    </div>
  );
}

export const Grid = ({ items }) => <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">{items.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 70} className="h-full"><ProductCard p={p} /></Reveal>)}</div>;
export const Orn = () => <span aria-hidden="true" className="mt-2 flex items-center gap-1.5"><i className="h-px w-12 bg-gold" /><i className="h-1.5 w-1.5 rotate-45 bg-gold" /><i className="h-px w-5 bg-gold/60" /></span>;
export const Section = ({ title, sub, link, children }) => <Reveal as="section" className="mx-auto max-w-7xl px-4 py-10 sm:py-14"><div className="mb-5 flex items-end justify-between gap-4"><div><h2 className="text-[1.75rem] leading-tight text-maroon sm:text-4xl">{title}</h2><Orn />{sub && <p className="mt-2 text-sm tracking-wide text-stone-600">{sub}</p>}</div>{link && <Link to={link} className="shrink-0 text-sm font-semibold text-maroon hover:underline">View all</Link>}</div>{children}</Reveal>;

function SearchBox({ onDone }) {
  const nav = useNavigate(); const { settings } = useApp(); const [q, setQ] = useState(''); const [res, setRes] = useState(null); const [open, setOpen] = useState(false);
  const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
  useEffect(() => { if (q.trim().length < 2) return setRes(null); const t = setTimeout(() => api.get('/search', { params: { q } }).then((r) => setRes(r.data)).catch(() => {}), 250); return () => clearTimeout(t); }, [q]);
  const go = (t) => { t = (t || '').trim(); if (!t) return; localStorage.setItem('recentSearches', JSON.stringify([t, ...recent.filter((x) => x !== t)].slice(0, 5))); setOpen(false); setQ(''); onDone?.(); nav('/shop?q=' + encodeURIComponent(t)); };
  const pick = () => { setOpen(false); setQ(''); onDone?.(); };
  const chips = (title, list) => list?.length > 0 && <div className="p-3"><p className="mb-2 text-xs font-semibold text-stone-500">{title}</p><div className="flex flex-wrap gap-2">{list.map((s) => <button key={s} onClick={() => go(s)} className="rounded-full border px-3 py-1 text-xs hover:border-maroon hover:text-maroon">{s}</button>)}</div></div>;
  return (
    <div className="relative w-full" onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <form onSubmit={(e) => { e.preventDefault(); go(q); }} role="search" className="flex overflow-hidden rounded-full border border-[#E8D7DE] bg-[#F4EAEE] p-1 focus-within:border-maroon">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, brands, categories" aria-label="Search" className="w-full px-4 py-2.5 text-sm outline-none" />
        <button className="rounded-full bg-maroon px-3 text-white" aria-label="Search"><Search size={18} /></button>
      </form>
      {open && <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-auto rounded-xl border bg-white shadow-xl">
        {!res ? <>{chips('Recent searches', recent)}{chips('Popular searches', settings.popularSearches)}{!recent.length && !settings.popularSearches?.length && <p className="p-4 text-sm text-stone-500">Type at least 2 letters to search</p>}</> : <>
          {res.products.map((p) => <Link key={p._id} to={`/product/${p.slug}`} onClick={pick} className="flex items-center gap-3 px-3 py-2 hover:bg-maroon-soft"><img src={img(p.images?.[0])} alt="" className="h-12 w-12 rounded-lg object-cover" /><span className="flex-1 text-sm">{p.name}</span><span className="text-sm font-semibold text-maroon">{inr(p.price)}</span></Link>)}
          {res.categories.map((c) => <Link key={c._id} to={`/category/${c.slug}`} onClick={pick} className="block px-3 py-2 text-sm hover:bg-maroon-soft">Category: <b>{c.name}</b></Link>)}
          {res.brands.map((b) => <Link key={b._id} to={`/brand/${b.slug}`} onClick={pick} className="block px-3 py-2 text-sm hover:bg-maroon-soft">Brand: <b>{b.name}</b></Link>)}
          {!res.products.length && !res.categories.length && !res.brands.length && <p className="p-4 text-sm text-stone-500">No matches for “{q}”</p>}
          {q.trim() && <button onClick={() => go(q)} className="w-full border-t p-3 text-sm font-semibold text-maroon hover:bg-maroon-soft">See all results for “{q}”</button>}</>}
      </div>}
    </div>
  );
}

const HeaderAction = ({ to, icon: Icon, label, count }) => (
  <Link to={to} aria-label={label} className="group flex flex-col items-center gap-1 text-maroon">
    <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gold/60 bg-white/80 transition group-hover:border-maroon group-hover:bg-maroon group-hover:text-white">
      <Icon size={19} />{count > 0 && <span key={count} className="bump absolute -right-1.5 -top-1.5 min-w-[18px] rounded-full bg-gold px-1 text-center text-[10px] font-bold leading-[18px] text-[#180810] ring-2 ring-white">{count}</span>}
    </span>
    <span className="hidden text-[10px] font-bold uppercase tracking-[0.18em] sm:block">{label}</span>
  </Link>
);

function Header() { // royal-header
  const { settings, cartCount, wish } = useApp(); const [cats, setCats] = useState([]); const [drawer, setDrawer] = useState(false); const [openCat, setOpenCat] = useState(null); const [scrolled, setScrolled] = useState(false); const loc = useLocation();
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data)).catch(() => {}); }, []);
  useEffect(() => setDrawer(false), [loc.pathname]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 60); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  const top = cats.filter((c) => !c.parent); const kids = (c) => cats.filter((k) => String(k.parent) === String(c._id));
  const ann = settings.announcements?.length ? settings.announcements : [];
  const name = settings.storeName || 'Store'; const [first, ...rest] = name.split(' '); const wa = String(settings.whatsapp || '').replace(/\D/g, '');
  const pill = 'rounded-full border border-gold px-5 py-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-[#180810]';
  return (
    <header className="showroom-header sticky top-0 z-40 bg-white shadow-md">
      {ann.length > 0 && <div className={`overflow-hidden border-b border-gold/40 bg-maroon-dark text-xs transition-all duration-300 ${scrolled ? 'max-h-0 border-0 py-0' : 'max-h-10 py-1.5'}`}><div className="marquee flex gap-16 whitespace-nowrap">{[...ann, ...ann, ...ann, ...ann].map((a, i) => <span key={i} className="tracking-wide text-white/95"><span className="mr-2 text-gold">✦</span>{a}</span>)}</div></div>}
      <div className="border-b border-gold/30 bg-gradient-to-b from-white to-[#F4EAEE]">
        <div className={`mx-auto flex max-w-7xl items-center gap-3 px-4 transition-all duration-300 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-8 ${scrolled ? 'py-2' : 'py-4'}`}>
          <button className="lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu /></button>
          <div className="hidden max-w-md lg:block"><SearchBox /></div>
          <Link to="/" aria-label={name} className="mx-auto shrink-0 text-center leading-tight lg:mx-0">
            {settings.logo ? <img src={img(settings.logo)} alt={name} className={`mx-auto transition-all duration-300 ${scrolled ? 'h-9' : 'h-14'}`} /> : <>
              <span className={`block font-display font-bold text-maroon transition-all duration-300 ${scrolled ? 'text-2xl' : 'text-3xl sm:text-4xl'}`}>{first}{rest.length > 0 && <span className="font-medium text-masala"> {rest.join(' ')}</span>}</span>
              {!scrolled && <span aria-hidden="true" className="mt-1 flex items-center justify-center gap-1.5"><i className="h-px w-8 bg-gold" /><i className="h-1.5 w-1.5 rotate-45 bg-gold" /><i className="h-px w-8 bg-gold" /></span>}
              {settings.tagline && !scrolled && <span className="mt-1 hidden max-w-[320px] truncate text-[10px] font-bold uppercase tracking-[0.25em] text-masala sm:block">{settings.tagline}</span>}</>}
          </Link>
          <div className="ml-auto flex items-center justify-end gap-4 lg:gap-6">
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="hidden items-center gap-2 xl:flex"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white"><MessageCircle size={20} /></span><span className="text-xs leading-tight text-stone-500">Need help? Chat with us<b className="block text-sm font-semibold text-maroon">+{wa}</b></span></a>}
            <HeaderAction to="/track" icon={Truck} label="Track" />
            <HeaderAction to="/wishlist" icon={Heart} label="Wishlist" count={wish.length} />
            <HeaderAction to="/cart" icon={ShoppingCart} label="Cart" count={cartCount} />
          </div>
        </div>
        <div className="px-4 pb-3 lg:hidden"><SearchBox /></div>
      </div>
      <nav className="relative hidden bg-gradient-to-b from-[#58152F] to-[#260B18] text-white lg:block" style={{ boxShadow: 'inset 0 1px 0 rgba(198, 161, 91,.55)' }}>
        <div className="mx-auto flex max-w-7xl items-center px-4">
          {top.map((c, i) => { const k = kids(c); return (
            <React.Fragment key={c._id}>
              {i > 0 && <span aria-hidden="true" className="mx-1 h-1.5 w-1.5 rotate-45 bg-gold/60" />}
              <div className="group static">
                <Link to={`/category/${c.slug}`} className={`relative flex items-center gap-1.5 px-4 py-3.5 text-[13px] font-semibold uppercase tracking-[0.14em] transition hover:text-gold after:absolute after:inset-x-4 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition group-hover:after:scale-x-100 ${loc.pathname.startsWith('/category/' + c.slug) ? 'text-gold after:scale-x-100' : ''}`}>{c.name}{k.length > 0 && <ChevronDown size={14} />}</Link>
                {k.length > 0 && <div className="invisible absolute left-0 right-0 top-full border-t-2 border-gold bg-[#F4EAEE] text-stone-800 opacity-0 shadow-2xl transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="mx-auto max-w-7xl p-6">
                    <div className="mb-4 flex items-center justify-between"><div><p className="font-display text-2xl font-bold text-maroon">Shop {c.name}</p><Orn /></div><Link to={`/category/${c.slug}`} className="text-sm font-bold uppercase tracking-wider text-maroon hover:underline">View all →</Link></div>
                    <div className="grid grid-cols-4 gap-3 xl:grid-cols-5">{k.map((s) => (
                      <Link key={s._id} to={`/category/${s.slug}`} className="flex items-center gap-3 rounded-xl border border-gold/50 bg-white p-2 transition hover:-translate-y-0.5 hover:border-maroon hover:shadow-md">
                        <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">{s.image && <img src={img(s.image)} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>
                        <span className="text-sm font-semibold leading-tight">{s.name}<span className="block text-xs font-normal text-stone-500">{s.count} products</span></span>
                      </Link>))}</div>
                  </div></div>}
              </div>
            </React.Fragment>); })}
          <div className="ml-auto flex items-center gap-3">
            <Link to="/about" className="px-3 text-[13px] font-semibold uppercase tracking-[0.14em] transition hover:text-gold">About</Link>
            {wa ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className={pill}>Contact us</a> : <Link to="/about" className={pill}>Contact us</Link>}
          </div>
        </div>
        <div className="h-[3px] bg-gradient-to-r from-transparent via-gold to-transparent" />
      </nav>
      {drawer && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} /><aside className="absolute left-0 top-0 h-full w-80 max-w-[85%] overflow-auto bg-white p-4">
        <div className="mb-4 flex items-center justify-between"><span className="font-display text-2xl font-bold text-maroon">Menu</span><button onClick={() => setDrawer(false)} aria-label="Close"><X /></button></div>
        <Link to="/shop" className="block border-b py-3 font-semibold">All products</Link>
        {top.map((c) => { const k = kids(c); return <div key={c._id} className="border-b"><div className="flex items-center justify-between"><Link to={`/category/${c.slug}`} className="flex-1 py-3 font-medium">{c.name}</Link>{k.length > 0 && <button onClick={() => setOpenCat(openCat === c._id ? null : c._id)} className="p-2" aria-label="Expand"><ChevronDown size={16} /></button>}</div>{openCat === c._id && <div className="pb-2 pl-3">{k.map((s) => <Link key={s._id} to={`/category/${s.slug}`} className="block py-1.5 text-sm text-stone-600">{s.name}</Link>)}</div>}</div>; })}
        <Link to="/track" className="block py-3">Track order</Link><Link to="/wishlist" className="block py-3">Wishlist</Link><Link to="/about" className="block py-3">About</Link>
        {wa && <a href={`https://wa.me/${wa}`} className="mt-2 block rounded-lg bg-[#25D366] py-2.5 text-center font-semibold text-white">Chat on WhatsApp</a>}
      </aside></div>}
    </header>
  );
}

function Footer() { // royal-footer
  const { settings: s, notify } = useApp(); const [cats, setCats] = useState([]); const [email, setEmail] = useState('');
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data.filter((c) => !c.parent))).catch(() => {}); }, []);
  const name = s.storeName || 'Store'; const [first, ...rest] = name.split(' '); const wa = String(s.whatsapp || '').replace(/\D/g, '');
  const social = [['instagram', Instagram], ['facebook', Facebook], ['youtube', Youtube]].filter(([k]) => s.social && s.social[k]);
  const trust = [[ShieldCheck, 'Secure checkout', 'UPI, cards and net banking'], [Truck, 'Track your order', 'Any time with your order number'], [MessageCircle, 'Talk to us', wa ? 'Quick help on WhatsApp' : 'We are happy to help'], ...(s.codEnabled !== false ? [[Wallet, 'Cash on delivery', 'Pay when it reaches you']] : [])];
  const pay = ['UPI', 'Cards', 'Net Banking', ...(s.codEnabled !== false ? ['Cash on delivery'] : [])];
  const L = ({ to, children }) => <li><Link to={to} className="group inline-flex items-center gap-2 text-[#F3E6EB]/80 transition hover:text-white"><span className="h-px w-3 bg-gold/60 transition-all group-hover:w-5 group-hover:bg-gold" />{children}</Link></li>;
  const Head = ({ children }) => <p className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-gold">{children}<span className="h-px flex-1 bg-gold/30" /></p>;
  return (
    <footer className="showroom-footer relative mt-16 bg-[#180810] text-[#F3E6EB]" style={{ backgroundImage: 'radial-gradient(circle at 15% 0%, rgba(198, 161, 91,.14), transparent 45%), radial-gradient(circle at 90% 100%, rgba(67,24,47,.6), transparent 50%), repeating-linear-gradient(45deg, rgba(243, 233, 214,.025) 0 1px, transparent 1px 14px)' }}>
      <div className="h-1 bg-gradient-to-r from-transparent via-gold to-transparent" />
      <div className="mx-auto max-w-7xl px-4 pt-12">
        <div className="rounded-2xl border border-gold/40 bg-gradient-to-r from-[#58152F] via-[#260B18] to-[#58152F] p-6 shadow-2xl sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
          <div><p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Stay in touch</p><h3 className="mt-1 text-2xl text-white sm:text-3xl">Join the {name} family</h3><p className="mt-1 text-sm text-[#F3E6EB]/75">Be the first to hear about new arrivals and combo offers.</p></div>
          <form className="mt-4 flex w-full max-w-md gap-2 sm:mt-0" onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return notify('Enter a valid email', 'err'); notify('Thank you for subscribing!'); setEmail(''); }}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Newsletter email" className="w-full rounded-lg border border-gold/40 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-[#F3E6EB]/50 focus:border-gold focus:outline-none" />
            <button className="btn btn-gold shrink-0">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-display text-4xl font-bold text-white">{first}{rest.length > 0 && <span className="font-medium text-gold"> {rest.join(' ')}</span>}</p>
          <span aria-hidden="true" className="mt-3 flex items-center gap-1.5"><i className="h-px w-16 bg-gold" /><i className="h-2 w-2 rotate-45 bg-gold" /><i className="h-px w-8 bg-gold/60" /></span>
          {s.tagline && <p className="mt-4 max-w-sm text-sm leading-6 text-[#F3E6EB]/80">{s.tagline}</p>}
          {social.length > 0 && <div className="mt-5 flex gap-3">{social.map(([k, I]) => <a key={k} href={s.social[k]} target="_blank" rel="noreferrer" aria-label={k} className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 text-gold transition hover:bg-gold hover:text-[#180810]"><I size={18} /></a>)}</div>}
        </div>
        <div className="lg:col-span-2"><Head>Shop</Head><ul className="space-y-2.5 text-sm"><L to="/shop">All products</L>{cats.slice(0, 6).map((c) => <L key={c._id} to={`/category/${c.slug}`}>{c.name}</L>)}</ul></div>
        <div className="lg:col-span-2"><Head>Help</Head><ul className="space-y-2.5 text-sm"><L to="/track">Track order</L><L to="/wishlist">Wishlist</L><L to="/page/shipping">Shipping policy</L><L to="/page/refund">Refund policy</L><L to="/page/privacy">Privacy policy</L><L to="/page/terms">Terms and conditions</L><L to="/about">About us</L></ul></div>
        <div className="lg:col-span-4"><Head>Visit and contact</Head>
          <ul className="space-y-3 text-sm text-[#F3E6EB]/85">
            {s.address && <li className="flex gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-gold" /><span className="whitespace-pre-line">{s.address}</span></li>}
            {s.phone && <li className="flex gap-3"><Phone size={17} className="shrink-0 text-gold" /><a href={`tel:${String(s.phone).replace(/\s/g, '')}`} className="hover:text-white">{s.phone}</a></li>}
            {s.email && <li className="flex gap-3"><Mail size={17} className="shrink-0 text-gold" /><a href={`mailto:${s.email}`} className="break-all hover:text-white">{s.email}</a></li>}
            {!s.address && !s.phone && !s.email && <li className="text-[#F3E6EB]/60">Add your address, phone and email in Admin, Settings.</li>}
          </ul>
          {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="btn btn-gold mt-5"><MessageCircle size={16} /> Chat on WhatsApp</a>}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4"><div className="grid gap-5 border-y border-gold/25 py-7 sm:grid-cols-2 lg:grid-cols-4">
        {trust.map(([I, t, sub]) => <div key={t} className="flex items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold"><I size={20} /></span><p className="text-sm font-bold text-white">{t}<span className="block text-xs font-normal text-[#F3E6EB]/65">{sub}</span></p></div>)}
      </div></div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[#F3E6EB]/70">
        <p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
        <div className="flex flex-wrap gap-2">{pay.map((m) => <span key={m} className="rounded-md border border-gold/40 px-2.5 py-1 font-semibold tracking-wide text-[#F3E6EB]/85">{m}</span>)}</div>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 rounded-full border border-gold/50 px-4 py-2 font-semibold text-gold transition hover:bg-gold hover:text-[#180810]"><ArrowUp size={14} /> Back to top</button>
      </div>
    </footer>
  );
}

function WhatsApp() {
  const { settings: s } = useApp(); if (!s.whatsapp) return null;
  return <a href={`https://wa.me/${String(s.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(s.whatsappMessage || 'Hello!')}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-20 right-4 md:bottom-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-lg transition hover:scale-105 sm:px-5"><MessageCircle /><span className="hidden text-sm font-semibold sm:inline">Chat with us</span></a>;
}

export function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(); const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!('IntersectionObserver' in window)) return setOn(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <Tag ref={ref} style={{ transitionDelay: delay + 'ms' }} className={`reveal ${on ? 'reveal-in' : ''} ${className}`} {...rest}>{children}</Tag>;
}

// Image that drifts slower than the page while scrolling. Parent must be `relative overflow-hidden`.
export function ParallaxImg({ src, alt = '', speed = 0.12, className = '' }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current; if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => { raf = 0; const r = el.parentElement.getBoundingClientRect(); const mid = r.top + r.height / 2 - window.innerHeight / 2; el.style.transform = `translate3d(0, ${(-mid * speed).toFixed(1)}px, 0) scale(1.18)`; };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update(); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [speed]);
  return <div ref={ref} className="absolute inset-0 will-change-transform"><img src={src} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} /></div>;
}

function ContactStrip() { // santhi-contact
  const { settings: s } = useApp(); const wa = String(s.whatsapp || '').replace(/\D/g, '');
  const tiles = [wa && [MessageCircle, 'Chat on WhatsApp', 'Quick replies', `https://wa.me/${wa}`], s.phone && [Phone, 'Call us', s.phone, `tel:${String(s.phone).replace(/\s/g, '')}`], s.email && [Mail, 'Email us', s.email, `mailto:${s.email}`], s.address && [MapPin, 'Visit our store', 'Get directions', `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`]].filter(Boolean);
  if (!tiles.length) return null;
  return <section className="mx-auto mt-12 max-w-7xl px-4"><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{tiles.map(([I, t, sub, href]) => <a key={t} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card flex items-center gap-3 p-4 transition hover:border-maroon"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-maroon-soft text-maroon"><I size={20} /></span><span className="min-w-0 text-sm font-bold">{t}<span className="block truncate text-xs font-normal text-stone-500">{sub}</span></span></a>)}</div></section>;
}

function MobileTabs({ count }) {
  const T = ({ to, icon: I, label, n }) => <NavLink to={to} end={to === '/'} className={({ isActive }) => `relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${isActive ? 'text-maroon' : 'text-stone-500'}`}><span className="relative"><I size={20} />{n > 0 && <span className="absolute -right-3 -top-1.5 rounded-full bg-maroon px-1.5 text-[10px] font-bold text-white">{n}</span>}</span>{label}</NavLink>;
  return <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-white md:hidden"><T to="/" icon={HomeIcon} label="Home" /><T to="/track" icon={Package} label="Track" /><T to="/shop" icon={Store} label="Shop" /><T to="/cart" icon={ShoppingCart} label="Cart" n={count} /></nav>;
}

export function Layout() {
  const loc = useLocation(); const { cartCount } = useApp(); useEffect(() => window.scrollTo(0, 0), [loc.pathname]);
  const tabs = !/^\/(product|checkout|combo)/.test(loc.pathname);
  return <><Header /><main key={loc.pathname} className="page-in min-h-[60vh]"><Outlet /></main><ContactStrip /><Footer /><WhatsApp />{tabs && <><div className="h-14 md:hidden" /><MobileTabs count={cartCount} /></>}</>;
}
