import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import api, { disc, img, inr } from '../api';
import { useApp } from '../ctx';
import { Grid, ParallaxImg, ProductCard, Reveal, Section, Spinner, Stars, useMeta } from '../components';

function Hero({ banners }) {
  const [i, setI] = useState(0); const n = banners.length;
  useEffect(() => { if (n < 2) return; const t = setInterval(() => setI((x) => (x + 1) % n), 5500); return () => clearInterval(t); }, [n]);
  if (!n) return null;
  return (
    <section className="relative mx-auto mt-4 max-w-7xl overflow-hidden rounded-xl px-0 sm:px-4" aria-roledescription="carousel">
      <div className="relative aspect-[16/9] overflow-hidden sm:rounded-2xl md:aspect-[16/6]">
        {banners.map((b, k) => (
          <div key={b._id} className={`absolute inset-0 transition-opacity duration-700 ${k === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
            <ParallaxImg src={img(b.image)} alt={b.title || ''} speed={0.12} className={k === i ? 'kenburns' : ''} />
            <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#240A10]/85 via-[#240A10]/45 to-transparent p-6 sm:p-14">
              <div key={k === i ? 'on' : 'off'} className={`max-w-lg text-white ${k === i ? 'hero-text' : 'opacity-0'}`}>
                {b.title && <h2 className="text-3xl leading-[1.08] sm:text-5xl">{b.title}</h2>}
                {b.subtitle && <p className="mt-2 text-sm text-white/85 sm:text-base">{b.subtitle}</p>}
                <Link to={b.link || '/shop'} className="btn btn-gold mt-5">{b.buttonText || 'Shop Now'}</Link>
              </div>
            </div>
          </div>))}
        {n > 1 && <>
          <button onClick={() => setI((i - 1 + n) % n)} aria-label="Previous slide" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-2"><ChevronLeft /></button>
          <button onClick={() => setI((i + 1) % n)} aria-label="Next slide" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-2"><ChevronRight /></button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">{banners.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-gold' : 'w-2 bg-white/70'}`} />)}</div></>}
      </div>
    </section>
  );
}

function Categories({ cats }) { // santhi-tiles
  const top = cats.filter((c) => !c.parent); const subs = cats.filter((c) => c.parent);
  if (!top.length) return null;
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-6"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {top.map((c) => (
          <Link key={c._id} to={`/category/${c.slug}`} className="group relative min-h-[200px] overflow-hidden rounded-xl bg-maroon text-white ring-1 ring-gold/30">
            {c.image && <img src={img(c.image)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-500 group-hover:scale-105" />}
            <div className="absolute inset-0 bg-gradient-to-r from-[#240A10]/85 via-[#240A10]/35 to-transparent" />
            <div className="relative flex min-h-[200px] flex-col justify-end p-6">
              <h3 className="text-2xl">{c.name}</h3>{c.description && <p className="text-sm text-white/80">{c.description}</p>}
              <span className="mt-3 inline-flex w-fit rounded-lg bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-maroon">Shop now</span>
              <p className="mt-2 text-xs text-white/85">{c.count} products{c.minPrice != null && <> · From {inr(c.minPrice)}</>} →</p>
            </div>
          </Link>))}
      </div></section>
      {subs.length > 0 && <section className="mx-auto max-w-7xl px-4 pt-8"><h2 className="mb-3 text-xl text-maroon">Shop categories</h2>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">{subs.map((s) => (
          <Link key={s._id} to={`/category/${s.slug}`} className="flex w-24 shrink-0 flex-col items-center gap-2 text-center">
            <span className="h-20 w-20 overflow-hidden rounded-full border-2 border-[#E8D7DE] bg-stone-100 transition hover:border-maroon">{s.image && <img src={img(s.image)} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>
            <span className="text-xs font-semibold leading-tight">{s.name}</span>
          </Link>))}</div></section>}
    </>
  );
}

function Shelf({ c, subs }) {
  const [items, setItems] = useState(null);
  useEffect(() => { api.get('/products', { params: { category: c.slug, sort: 'popular', limit: 4 } }).then((r) => setItems(r.data.items)).catch(() => setItems([])); }, [c.slug]);
  if (items && !items.length && !subs.length) return null;
  return (
    <Section title={`Shop ${c.name}`} link={`/category/${c.slug}`}>
      {subs.length > 0 && <div className="no-scrollbar mb-5 flex gap-3 overflow-x-auto pb-1">{subs.map((s) => (
        <Link key={s._id} to={`/category/${s.slug}`} className="flex shrink-0 items-center gap-2 rounded-xl border border-[#E8D7DE] bg-white p-2 pr-4 transition hover:border-maroon">
          <span className="h-12 w-12 overflow-hidden rounded-lg bg-stone-100">{s.image && <img src={img(s.image)} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>
          <span className="text-sm font-semibold leading-tight">{s.name}<span className="block text-xs font-normal text-stone-500">{s.count} products</span></span>
        </Link>))}</div>}
      {items && items.length > 0 && <><h3 className="mb-3 text-base font-semibold text-stone-600">Popular in {c.name}</h3><Grid items={items} /></>}
    </Section>
  );
}

function Shelves({ cats }) { return <>{cats.filter((c) => !c.parent).map((c) => <Shelf key={c._id} c={c} subs={cats.filter((s) => String(s.parent) === String(c._id))} />)}</>; }

function Why() {
  const { settings: s } = useApp(); const wa = String(s.whatsapp || '').replace(/\D/g, '');
  const items = [['Secure checkout', 'UPI, cards & net banking', '/shop'], ['Easy order tracking', 'Track your order any time', '/track'], wa ? ['WhatsApp support', 'Chat with us', `https://wa.me/${wa}`] : ['Wishlist', 'Save items for later', '/wishlist'], ['Shop all products', 'Explore the full range →', '/shop']];
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14"><h2 className="mb-5 text-2xl text-maroon sm:text-3xl">Why customers choose {s.storeName || 'us'}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{items.map(([t, sub, href]) => {
        const body = <><p className="text-base font-bold text-maroon">{t}</p><p className="mt-1 text-sm text-stone-500">{sub}</p></>;
        return href.startsWith('http') ? <a key={t} href={href} target="_blank" rel="noreferrer" className="card block p-5 transition hover:border-maroon">{body}</a> : <Link key={t} to={href} className="card block p-5 transition hover:border-maroon">{body}</Link>;
      })}</div></section>
  );
}

export const embedOf = (url) => { // video-embed
  const u = String(url || '');
  const ig = u.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/i);
  if (ig && !/instagram\.com\/share\//i.test(u)) { const k = ig[1].toLowerCase(); return { kind: 'instagram', src: `https://www.instagram.com/${k === 'p' ? 'p' : k === 'tv' ? 'tv' : 'reel'}/${ig[2]}/embed/` }; }
  const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|embed\/|watch\?v=))([\w-]{11})/i);
  if (yt) return { kind: 'youtube', id: yt[1], src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&playsinline=1`, thumb: `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg` };
  return null;
};

function Reel({ v, onOpen, sound, setSound }) { // santhi-reels-2
  const emb = embedOf(v.videoUrl); const external = !emb && /^https?:\/\/(www\.)?instagram\.com/i.test(v.videoUrl || ''); const yt = !!emb && emb.kind === 'youtube';
  const ref = useRef(); const box = useRef(); const frame = useRef(); const [live, setLive] = useState(false);
  const p = v.product; const poster = v.thumbnail ? img(v.thumbnail) : (emb && emb.thumb) || img(p.images?.[0]);
  useEffect(() => { // uploaded video file: play only while on screen
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!el.getAttribute('src')) el.setAttribute('src', img(v.videoUrl)); el.play().catch(() => {}); }
      else { el.pause(); setSound(false); }
    }, { threshold: 0.6 });
    io.observe(el); return () => io.disconnect();
  }, [v.videoUrl]); // eslint-disable-line
  useEffect(() => { // YouTube: load the player only while the card is on screen
    if (!yt || !box.current) return;
    const io = new IntersectionObserver(([e]) => { setLive(e.isIntersecting); if (!e.isIntersecting) setSound(false); }, { threshold: 0.6 });
    io.observe(box.current); return () => io.disconnect();
  }, [yt]); // eslint-disable-line
  useEffect(() => {
    if (ref.current) ref.current.muted = !sound;
    if (frame.current && frame.current.contentWindow) frame.current.contentWindow.postMessage(JSON.stringify({ event: 'command', func: sound ? 'unMute' : 'mute', args: [] }), '*');
  }, [sound]);
  const badge = <span className="pointer-events-none absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[11px] font-semibold text-white">{sound ? <><Volume2 size={13} /> Sound on</> : <><VolumeX size={13} /> Tap for sound</>}</span>;
  return (
    <div ref={box} className="relative aspect-[9/16] w-[62%] shrink-0 snap-start overflow-hidden rounded-2xl bg-stone-900 sm:w-[40%] md:w-[30%] lg:w-[calc(20%-10px)]">
      {yt ? (
        <>
          {live
            ? <iframe ref={frame} title={p.name} src={`https://www.youtube-nocookie.com/embed/${emb.id}?autoplay=1&mute=1&loop=1&playlist=${emb.id}&controls=0&modestbranding=1&playsinline=1&rel=0&enablejsapi=1`} allow="autoplay; encrypted-media" className="pointer-events-none h-full w-full border-0 bg-black" />
            : <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover" />}
          <button type="button" onClick={() => setSound(!sound)} aria-label={`${p.name} video. Tap for sound`} className="absolute inset-0" />
          {badge}
        </>
      ) : emb || external ? (
        <button type="button" onClick={() => (external ? window.open(v.videoUrl, '_blank', 'noopener') : onOpen(v))} aria-label={`Play video: ${p.name}`} className="relative block h-full w-full">
          <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute inset-0 flex items-center justify-center"><span className="rounded-full bg-black/55 p-4 text-white"><Play size={26} /></span></span>
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">{(emb && emb.kind) || 'instagram'}</span>
        </button>
      ) : (
        <>
          <video ref={ref} poster={img(v.thumbnail)} muted loop playsInline preload="none" onClick={() => setSound(!sound)} className="h-full w-full cursor-pointer object-cover" aria-label={`${p.name} video. Tap for sound`} />
          {badge}
        </>
      )}
      <Link to={`/product/${p.slug}`} className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-xl bg-white/95 p-1.5 shadow-lg backdrop-blur transition hover:bg-white">
        <img src={img(p.images?.[0])} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 block text-xs font-semibold leading-tight text-stone-800">{p.name}</span>
          <span className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 text-xs"><b className="text-maroon">{inr(p.price)}</b>{p.mrp > p.price && <><s className="text-stone-400">{inr(p.mrp)}</s><span className="font-bold text-green-700">{disc(p)}% OFF</span></>}</span>
        </span>
      </Link>
    </div>
  );
}

function Viewer({ v, onClose }) {
  const ref = useRef(); const p = v.product; const emb = embedOf(v.videoUrl);
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; }; }, [onClose]);
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="relative flex max-h-full w-full max-w-md flex-col overflow-hidden rounded-2xl bg-black" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white"><X size={18} /></button>
        {emb
          ? <iframe title={v.title || p.name} src={emb.src} className="h-[78vh] w-full border-0 bg-white" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
          : <video ref={ref} src={img(v.videoUrl)} poster={img(v.thumbnail)} autoPlay loop playsInline controls className="max-h-[75vh] w-full bg-black object-contain" />}
        <div className="flex items-center gap-3 bg-white p-3"><img src={img(p.images?.[0])} alt="" className="h-12 w-12 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{p.name}</p><p className="text-sm font-semibold text-maroon">{inr(p.price)}</p></div><Link to={`/product/${p.slug}`} className="btn btn-primary !px-4">Shop</Link></div>
      </div>
    </div>
  );
}

function Reels({ videos }) {
  const [open, setOpen] = useState(null); const [sound, setSound] = useState(null); if (!videos.length) return null;
  return (
    <Section title="See It in Action – Tap to Shop" sub="See our bestsellers up close. Tap a video for sound.">
      <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-2">
        {videos.map((v) => <Reel key={v._id} v={v} onOpen={setOpen} sound={sound === v._id} setSound={(on) => setSound((cur) => (on ? v._id : cur === v._id ? null : cur))} />)}
      </div>
      {open && createPortal(<Viewer v={open} onClose={() => setOpen(null)} />, document.body)}
    </Section>
  );
}

const BRAND_TONES = [['#58152F', '#F3E6EB'], ['#70264B', '#F7F0F2'], ['#260B18', '#F3E6EB'], ['#C6A15B', '#180810'], ['#F3E6EB', '#58152F'], ['#180810', '#F3E6EB']];

function Brands({ brands }) { // palette-brands
  if (!brands.length) return null; const list = [...brands, ...brands, ...brands, ...brands].slice(0, Math.max(brands.length * 2, 12)); const loop = [...list, ...list];
  return (
    <section className="my-8 bg-maroon py-10">
      <h2 className="mb-6 text-center text-2xl text-white sm:text-3xl">Top Brands. One Trusted Store.</h2>
      <div className="marquee-wrap overflow-hidden"><div className="marquee flex items-center gap-4">
        {loop.map((b, i) => {
          const t = BRAND_TONES[Math.max(0, brands.findIndex((x) => x._id === b._id)) % BRAND_TONES.length];
          return (
            <Link key={b._id + i} to={`/brand/${b.slug}`} title={b.name} style={b.logo ? { background: '#fff' } : { background: '#fff', color: '#85171c' }} className="flex h-20 w-44 shrink-0 items-center justify-center rounded-xl border border-black/10 px-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              {b.logo ? <img src={img(b.logo)} alt={b.name} loading="lazy" className="max-h-12 max-w-full object-contain" /> : <span className="text-lg font-bold tracking-wide">{b.name}</span>}
            </Link>);
        })}
      </div></div>
    </section>
  );
}

function Combo({ c }) {
  if (!c.products?.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14"><div className="grid gap-5 lg:grid-cols-3">
      <div className="relative overflow-hidden rounded-2xl bg-maroon p-7 text-white">
        {c.image && <ParallaxImg src={img(c.image)} speed={0.1} className="opacity-25" />}
        <div className="relative"><h2 className="text-3xl text-gold">{c.title}</h2><p className="mt-2 text-white/85">{c.description}</p>
          {c.includes?.length > 0 && <><p className="mt-5 text-sm font-semibold">What's included</p><ul className="mt-2 space-y-1 text-sm text-white/85">{c.includes.map((x) => <li key={x}>✓ {x}</li>)}</ul></>}
          <Link to={`/collection/${c._id}`} className="btn btn-gold mt-6">Shop all {c.title.toLowerCase().includes('combo') ? 'combos' : 'items'}</Link></div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:col-span-2">{c.products.slice(0, 4).map((p) => <ProductCard key={p._id} p={p} />)}</div>
    </div></section>
  );
}

function Needs({ list }) {
  if (!list.length) return null;
  return (
    <Section title="Shop by Need" sub="Collections built around what you're doing">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{list.map((c) => (
        <Link key={c._id} to={`/collection/${c._id}`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-maroon">
          {c.image && <ParallaxImg src={img(c.image)} speed={0.08} className="transition duration-500 group-hover:scale-105" />}
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 to-transparent p-4 text-white"><p className="font-display text-xl">{c.title}</p><p className="line-clamp-2 text-xs text-white/80">{c.description}</p></div>
        </Link>))}</div>
    </Section>
  );
}

function Recent() {
  const [r, setR] = useState([]); useEffect(() => setR(JSON.parse(localStorage.getItem('recent') || '[]')), []);
  if (!r.length) return null; return <Section title="Recently Viewed"><Grid items={r.slice(0, 4)} /></Section>;
}

function CountUp({ value }) {
  const ref = useRef(); const [txt, setTxt] = useState(value);
  useEffect(() => {
    const m = String(value).match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/); const el = ref.current;
    if (!m || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const end = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length; setTxt(m[1] + '0' + m[3]);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now();
      const tick = (t) => { const p = Math.min(1, (t - t0) / 1400), v = end * (1 - Math.pow(1 - p, 3)); setTxt(m[1] + v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3]); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el); return () => io.disconnect();
  }, [value]);
  return <span ref={ref}>{txt}</span>;
}

function About({ s }) { // santhi-about
  const name = s.storeName || 'our store'; const wa = String(s.whatsapp || '').replace(/\D/g, ''); const pics = (s.gallery || []).slice(0, 3); const [first, ...more] = pics;
  const text = s.aboutText || `Dheeran Furniture has been building bedroom, living room and pooja furniture for households across Tamil Nadu since 1997. What started as a Tirupur workshop is still run the same way today — combo packages priced fairly, delivered free across the state, and built to furnish a whole home at once.${s.address ? ' Visit us: ' + s.address + '.' : ''}`;
  const mapSrc = s.mapEmbed ? ((String(s.mapEmbed).match(/src="([^"]+)"/) || [])[1] || String(s.mapEmbed).trim()) : '';
  return (
    <section className="bg-cream py-12">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 lg:grid-cols-2">
        <div className="relative min-h-[300px] overflow-hidden rounded-3xl bg-maroon">
          {first ? <ParallaxImg src={img(first)} speed={0.06} /> : (
            <>
              <span className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-gold/25" /><span className="absolute -bottom-16 -left-10 h-64 w-64 rounded-full bg-gold/15" />
              <div className="relative flex min-h-[300px] items-center justify-center p-8 text-center"><p className="text-4xl font-extrabold text-white">{name}</p></div>
            </>)}
          {more.length > 0 && <div className="absolute bottom-3 right-3 flex gap-2">{more.map((g) => <img key={g} src={img(g)} alt="" loading="lazy" className="h-20 w-20 rounded-xl border-2 border-white object-cover shadow" />)}</div>}
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-masala">Established 1997 · Tirupur</p>
          <h2 className="mt-1 text-3xl text-maroon sm:text-4xl">{s.aboutTitle || 'Trust, quality and comfort — for over 25 years.'}</h2>
          <p className="mt-3 whitespace-pre-line leading-7 text-stone-700">{text}</p>
          {s.stats?.length > 0 && <div className="mt-6 grid grid-cols-3 gap-3">{s.stats.map((x, i) => <div key={i} className="rounded-xl border border-[#E8D7DE] bg-white p-4 text-center"><p className="text-2xl font-extrabold text-maroon"><CountUp value={x.value} /></p><p className="text-xs text-stone-600">{x.label}</p></div>)}</div>}
          <div className="mt-6 flex flex-wrap gap-3"><Link to="/shop" className="btn btn-primary">Shop all products</Link>{wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="btn btn-outline">Chat on WhatsApp</a>}</div>
        </div>
      </div>
      {mapSrc && <div className="mx-auto mt-8 max-w-7xl px-4"><iframe title="Store location" src={mapSrc} loading="lazy" className="h-72 w-full rounded-2xl border-0" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>}
    </section>
  );
}

function ComboBuilders({ list }) {
  if (!list.length) return null;
  return (
    <Section title="Build Your Own Combo" sub="Pick your favourite for each item and save more" link="/combos">
      <div className="grid gap-4 md:grid-cols-3">{list.map((c) => (
        <Link key={c._id} to={`/combo/${c._id}`} className="card group overflow-hidden transition hover:border-gold hover:shadow-md">
          <div className="aspect-[16/10] overflow-hidden bg-maroon-soft">{c.image && <img src={img(c.image)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}</div>
          <div className="p-4"><h3 className="text-lg text-maroon">{c.title}</h3><p className="line-clamp-2 text-sm text-stone-500">{c.description}</p><p className="mt-2 text-xs text-stone-600">You choose: {c.slots.map((s) => s.label).join(', ')}</p><p className="mt-2 text-sm font-semibold text-maroon">{c.discountType === 'percent' ? `${c.discountValue}% off` : `₹${c.discountValue} off`} · Customise</p></div>
        </Link>))}</div>
    </Section>
  );
}

export default function Home() {
  const { settings } = useApp(); const [d, setD] = useState(null); const [cats, setCats] = useState([]); const [builders, setBuilders] = useState([]); const [err, setErr] = useState(false);
  useMeta(settings.storeName, settings.tagline);
  useEffect(() => { Promise.all([api.get('/home'), api.get('/categories'), api.get('/products', { params: { tag: 'combo', limit: 4 } }).then((r) => ({ data: r.data.items })).catch(() => ({ data: [] }))]).then(([h, c, cb]) => { setD(h.data); setCats(c.data); setBuilders(cb.data); }).catch(() => setErr(true)); }, []);
  if (err) return <p className="py-20 text-center text-stone-500">We couldn't load the store. Check that the API is running and refresh.</p>;
  if (!d) return <Spinner />;
  const rows = [['Best Sellers', d.bestsellers, '/shop?tag=bestseller'], ['New Arrivals', d.newArrivals, '/shop?sort=newest'], ['Trending Products', d.trending, '/shop?tag=trending'], ['Featured Products', d.featured, '/shop'], ['Special Offers', d.offers, '/shop?discount=20'], ['Top Rated Products', d.topRated, '/shop?rating=4&sort=rating']];
  const combos = d.collections.filter((c) => c.type === 'combo'), needs = d.collections.filter((c) => c.type === 'need');
  return (
    <>
      <Hero banners={d.banners} /><Categories cats={cats} /><Shelves cats={cats} />
      {rows.slice(0, 2).map(([t, p, l]) => p.length > 0 && <Section key={t} title={t} link={l}><Grid items={p} /></Section>)}
      <Reels videos={d.videos} />
      {rows.slice(2, 4).map(([t, p, l]) => p.length > 0 && <Section key={t} title={t} link={l}><Grid items={p} /></Section>)}
      <Brands brands={d.brands} />
      {builders.length > 0 && <Section title="Combo Sets" sub="Complete sets at one combo price" link="/category/combos"><Grid items={builders} /></Section>}{combos.map((c) => <Combo key={c._id} c={c} />)}
      <Needs list={needs} />
      {rows.slice(4).map(([t, p, l]) => p.length > 0 && <Section key={t} title={t} link={l}><Grid items={p} /></Section>)}
      <Recent />
      {d.reviews.length > 0 && <Section title="What customers say"><div className="grid gap-4 md:grid-cols-3">{d.reviews.map((r) => <div key={r._id} className="card p-5"><Stars value={r.rating} /><p className="mt-2 text-sm text-stone-600">{r.comment}</p><p className="mt-3 text-sm font-semibold">{r.name}</p>{r.product && <Link to={`/product/${r.product.slug}`} className="text-xs text-maroon">{r.product.name}</Link>}</div>)}</div></Section>}
      <About s={settings} /><Why />
    </>
  );
}
