import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Package, Truck, Home as HomeIcon, Store, Heart, Menu, Search, ShoppingCart, Star, User, X, ChevronDown, MessageCircle, Loader2, Instagram, Facebook, Youtube, Phone, Mail, MapPin } from 'lucide-react';
import api, { disc, img, inr } from './api';
import { useApp } from './ctx';

export const Spinner = () => <div className="flex justify-center py-16"><Loader2 className="animate-spin text-maroon" /></div>;
export const Empty = ({ title, text, children }) => <div className="py-16 text-center"><h3 className="text-xl text-maroon">{title}</h3>{text && <p className="mt-2 text-stone-500">{text}</p>}<div className="mt-5">{children}</div></div>;
export const Stars = ({ value = 0, n }) => <span className="inline-flex items-center gap-0.5 text-gold" aria-label={`${value} out of 5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={14} fill={i <= Math.round(value) ? 'currentColor' : 'none'} />)}{n != null && <span className="ml-1 text-xs text-stone-500">({n})</span>}</span>;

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
    <div className="group card flex h-full flex-col overflow-hidden transition hover:border-gold hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-stone-50">
        <Link to={`/product/${p.slug}`} aria-label={p.name}>
          <img src={img(p.images?.[0])} alt={p.name} loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition duration-500 ${p.images?.[1] ? 'group-hover:opacity-0' : 'group-hover:scale-105'}`} />
          {p.images?.[1] && <img src={img(p.images[1])} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />}
        </Link>
        {d > 0 && <span className="absolute left-2 top-2 rounded-full bg-maroon px-2 py-0.5 text-xs font-semibold text-white">{d}% off</span>}
        <button onClick={() => toggleWish(p._id)} aria-label="Toggle wishlist" className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-maroon shadow"><Heart size={16} fill={liked ? 'currentColor' : 'none'} /></button>
        <button disabled={out} onClick={() => (p.variants?.length ? nav(`/product/${p.slug}`) : add(p))} className="btn btn-primary absolute inset-x-3 bottom-3 translate-y-14 !py-2 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">{out ? 'Out of stock' : p.variants?.length ? 'Select option' : 'Quick add'}</button>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="text-xs text-stone-500">{p.brand?.name || '\u00a0'}</p>
        <Link to={`/product/${p.slug}`} className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-medium hover:text-maroon">{p.name}</Link>
        <div className="mt-1 h-5">{p.numReviews > 0 && <Stars value={p.rating} n={p.numReviews} />}</div>
        <div className="mt-1 flex items-baseline gap-2"><span className="font-semibold text-maroon">{inr(p.price)}</span>{p.mrp > p.price && <span className="text-xs text-stone-400 line-through">{inr(p.mrp)}</span>}</div>
        <p className={`text-xs ${out ? 'text-red-600' : p.stock <= 5 ? 'text-amber-600' : 'text-green-700'}`}>{out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</p>
        <div className="mt-3 flex gap-2 md:hidden"><button disabled={out} onClick={() => (p.variants?.length ? nav(`/product/${p.slug}`) : add(p))} className="btn btn-primary flex-1 !py-2">Add</button></div>
        <Link to={`/product/${p.slug}`} className="btn btn-outline mt-3 !py-1.5 max-md:hidden">View product</Link>
      </div>
    </div>
  );
}

export const Grid = ({ items }) => <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">{items.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 70} className="h-full"><ProductCard p={p} /></Reveal>)}</div>;
export const Section = ({ title, sub, link, children }) => <Reveal as="section" className="mx-auto max-w-7xl px-4 py-8"><div className="mb-5 flex items-end justify-between gap-4"><div><h2 className="text-2xl text-maroon sm:text-3xl">{title}</h2>{sub && <p className="mt-1 text-sm text-stone-500">{sub}</p>}</div>{link && <Link to={link} className="shrink-0 text-sm font-semibold text-maroon hover:underline">View all</Link>}</div>{children}</Reveal>;

function SearchBox({ onDone }) {
  const nav = useNavigate(); const { settings } = useApp(); const [q, setQ] = useState(''); const [res, setRes] = useState(null); const [open, setOpen] = useState(false);
  const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
  useEffect(() => { if (q.trim().length < 2) return setRes(null); const t = setTimeout(() => api.get('/search', { params: { q } }).then((r) => setRes(r.data)).catch(() => {}), 250); return () => clearTimeout(t); }, [q]);
  const go = (t) => { t = (t || '').trim(); if (!t) return; localStorage.setItem('recentSearches', JSON.stringify([t, ...recent.filter((x) => x !== t)].slice(0, 5))); setOpen(false); setQ(''); onDone?.(); nav('/shop?q=' + encodeURIComponent(t)); };
  const pick = () => { setOpen(false); setQ(''); onDone?.(); };
  const chips = (title, list) => list?.length > 0 && <div className="p-3"><p className="mb-2 text-xs font-semibold text-stone-500">{title}</p><div className="flex flex-wrap gap-2">{list.map((s) => <button key={s} onClick={() => go(s)} className="rounded-full border px-3 py-1 text-xs hover:border-maroon hover:text-maroon">{s}</button>)}</div></div>;
  return (
    <div className="relative w-full" onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <form onSubmit={(e) => { e.preventDefault(); go(q); }} role="search" className="flex overflow-hidden rounded-full border border-[#e6dcc6] bg-[#faf6ee] p-1 focus-within:border-maroon">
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
  <Link to={to} aria-label={label} className="flex flex-col items-center gap-0.5 text-maroon hover:opacity-80">
    <span className="relative"><Icon size={21} />{count > 0 && <span key={count} className="bump absolute -right-3 -top-2 min-w-[18px] rounded-full bg-maroon px-1 text-center text-[10px] font-bold leading-[18px] text-white">{count}</span>}</span>
    <span className="hidden text-[11px] font-bold uppercase tracking-wider sm:block">{label}</span>
  </Link>
);

function Header() { // santhi-header
  const { settings, cartCount, wish } = useApp(); const [cats, setCats] = useState([]); const [drawer, setDrawer] = useState(false); const [openCat, setOpenCat] = useState(null); const loc = useLocation();
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data)).catch(() => {}); }, []);
  useEffect(() => setDrawer(false), [loc.pathname]);
  const top = cats.filter((c) => !c.parent); const kids = (c) => cats.filter((k) => String(k.parent) === String(c._id));
  const ann = settings.announcements?.length ? settings.announcements : [];
  const name = settings.storeName || 'Store'; const [first, ...rest] = name.split(' '); const wa = String(settings.whatsapp || '').replace(/\D/g, '');
  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {ann.length > 0 && <div className="overflow-hidden bg-maroon-dark py-1.5 text-xs"><div className="marquee flex gap-16 whitespace-nowrap">{[...ann, ...ann, ...ann, ...ann].map((a, i) => <span key={i} className="text-white/95">✦ {a}</span>)}</div></div>}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 lg:gap-6">
        <button className="lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu /></button>
        <Link to="/" className="shrink-0 leading-tight">
          {settings.logo ? <img src={img(settings.logo)} alt={name} className="h-11" /> : <>
            <span className="block text-2xl font-extrabold text-maroon">{first}{rest.length > 0 && <span className="font-medium text-gold"> {rest.join(' ')}</span>}</span>
            {settings.tagline && <span className="mt-0.5 hidden max-w-[230px] truncate rounded-md bg-gold-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-maroon sm:inline-block">{settings.tagline}</span>}</>}
        </Link>
        <div className="mx-2 hidden max-w-xl flex-1 md:block"><SearchBox /></div>
        {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="hidden items-center gap-2 xl:flex"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white"><MessageCircle size={20} /></span><span className="text-xs leading-tight text-stone-500">Need help? Chat with us<b className="block text-sm font-semibold text-maroon">+{wa}</b></span></a>}
        <div className="ml-auto flex items-center gap-5">
          <HeaderAction to="/track" icon={Truck} label="Track" />
          <HeaderAction to="/wishlist" icon={Heart} label="Wishlist" count={wish.length} />
          <HeaderAction to="/cart" icon={ShoppingCart} label="Cart" count={cartCount} />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden"><SearchBox /></div>
      <nav className="relative hidden bg-maroon text-white lg:block"><div className="mx-auto flex max-w-7xl items-center px-4">
        {top.map((c) => { const k = kids(c); return (
          <div key={c._id} className="group static">
            <Link to={`/category/${c.slug}`} className="flex items-center gap-1 px-4 py-3.5 text-sm font-semibold hover:bg-maroon-dark">{c.name}{k.length > 0 && <ChevronDown size={14} />}</Link>
            {k.length > 0 && <div className="invisible absolute left-0 right-0 top-full border-t bg-white text-stone-800 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <div className="mx-auto max-w-7xl p-6">
                <div className="mb-4 flex items-center justify-between"><p className="text-lg font-bold text-maroon">Shop {c.name}</p><Link to={`/category/${c.slug}`} className="text-sm font-semibold text-maroon hover:underline">View all →</Link></div>
                <div className="grid grid-cols-4 gap-3 xl:grid-cols-5">{k.map((s) => (
                  <Link key={s._id} to={`/category/${s.slug}`} className="flex items-center gap-3 rounded-xl border border-[#eadfc9] p-2 transition hover:border-maroon">
                    <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">{s.image && <img src={img(s.image)} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>
                    <span className="text-sm font-semibold leading-tight">{s.name}<span className="block text-xs font-normal text-stone-500">{s.count} products</span></span>
                  </Link>))}</div>
              </div></div>}
          </div>); })}
        <div className="ml-auto flex items-center gap-2">
          <Link to="/about" className="px-3 text-sm font-semibold hover:underline">About</Link>
          {wa ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="rounded-full border border-white/70 px-4 py-1.5 text-sm font-semibold transition hover:bg-white hover:text-maroon">Contact us</a> : <Link to="/about" className="rounded-full border border-white/70 px-4 py-1.5 text-sm font-semibold transition hover:bg-white hover:text-maroon">Contact us</Link>}
        </div>
      </div></nav>
      {drawer && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} /><aside className="absolute left-0 top-0 h-full w-80 max-w-[85%] overflow-auto bg-white p-4">
        <div className="mb-4 flex items-center justify-between"><span className="text-xl font-bold text-maroon">Menu</span><button onClick={() => setDrawer(false)} aria-label="Close"><X /></button></div>
        <Link to="/shop" className="block border-b py-3 font-semibold">All products</Link>
        {top.map((c) => { const k = kids(c); return <div key={c._id} className="border-b"><div className="flex items-center justify-between"><Link to={`/category/${c.slug}`} className="flex-1 py-3 font-medium">{c.name}</Link>{k.length > 0 && <button onClick={() => setOpenCat(openCat === c._id ? null : c._id)} className="p-2" aria-label="Expand"><ChevronDown size={16} /></button>}</div>{openCat === c._id && <div className="pb-2 pl-3">{k.map((s) => <Link key={s._id} to={`/category/${s.slug}`} className="block py-1.5 text-sm text-stone-600">{s.name}</Link>)}</div>}</div>; })}
        <Link to="/track" className="block py-3">Track order</Link><Link to="/wishlist" className="block py-3">Wishlist</Link><Link to="/about" className="block py-3">About</Link>
        {wa && <a href={`https://wa.me/${wa}`} className="mt-2 block rounded-lg bg-[#25D366] py-2.5 text-center font-semibold text-white">Chat on WhatsApp</a>}
      </aside></div>}
    </header>
  );
}

function Footer() {
  const { settings: s } = useApp(); const [cats, setCats] = useState([]); const [email, setEmail] = useState(''); const { notify } = useApp();
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data.filter((c) => !c.parent).slice(0, 6))).catch(() => {}); }, []);
  const L = ({ to, children }) => <li><Link to={to} className="text-white/75 hover:text-gold">{children}</Link></li>;
  return (
    <footer className="mt-12 bg-maroon-dark text-sm text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2"><p className="font-display text-2xl text-gold">{s.storeName}</p><p className="mt-3 max-w-sm text-white/75">{s.tagline}</p>
          <form className="mt-5 flex max-w-sm gap-2" onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return notify('Enter a valid email', 'err'); notify('Thanks for subscribing!'); setEmail(''); }}><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Newsletter email" className="w-full rounded-full px-4 py-2 text-stone-900" /><button className="btn btn-gold">Join</button></form>
          <div className="mt-5 flex gap-3 text-white/80">{s.social?.instagram && <a href={s.social.instagram} aria-label="Instagram"><Instagram /></a>}{s.social?.facebook && <a href={s.social.facebook} aria-label="Facebook"><Facebook /></a>}{s.social?.youtube && <a href={s.social.youtube} aria-label="YouTube"><Youtube /></a>}</div></div>
        <div><p className="mb-3 font-semibold text-gold">Quick links</p><ul className="space-y-2"><L to="/shop">All products</L><L to="/about">About us</L><L to="/track">Track order</L><L to="/wishlist">Wishlist</L><L to="/cart">Cart</L></ul></div>
        <div><p className="mb-3 font-semibold text-gold">Categories</p><ul className="space-y-2">{cats.map((c) => <L key={c._id} to={`/category/${c.slug}`}>{c.name}</L>)}</ul></div>
        <div><p className="mb-3 font-semibold text-gold">Contact</p><ul className="space-y-2 text-white/75">{s.address && <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0" />{s.address}</li>}{s.phone && <li className="flex gap-2"><Phone size={16} />{s.phone}</li>}{s.email && <li className="flex gap-2"><Mail size={16} />{s.email}</li>}{s.whatsapp && <li><a className="hover:text-gold" href={`https://wa.me/${s.whatsapp}`}>WhatsApp us</a></li>}</ul></div>
      </div>
      <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-white/70">
        <div className="flex flex-wrap gap-4"><Link to="/page/shipping">Shipping policy</Link><Link to="/page/privacy">Privacy policy</Link><Link to="/page/refund">Refund policy</Link><Link to="/page/terms">Terms & conditions</Link></div>
        <div className="flex gap-2">{['UPI', 'Cards', 'Net Banking', 'COD'].map((m) => <span key={m} className="rounded border border-white/30 px-2 py-0.5">{m}</span>)}</div>
        <p>© {new Date().getFullYear()} {s.storeName}. All rights reserved.</p></div></div>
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
