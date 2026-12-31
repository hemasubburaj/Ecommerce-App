import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Heart, Minus, Plus, RotateCcw, Truck, X } from 'lucide-react';
import api, { disc, errMsg, img, inr } from '../api';
import { useApp } from '../ctx';
import { Empty, Grid, Spinner, Stars, useMeta } from '../components';
import SetContents from './SetContents';

export function Gallery({ images, name }) { // strip-gallery
  const [i, setI] = useState(0); const [zoom, setZoom] = useState(null); const [open, setOpen] = useState(false); const [x0, setX0] = useState(null); const strip = useRef(); const n = images.length;
  const desktop = () => window.matchMedia('(min-width: 768px)').matches;
  useEffect(() => setI(0), [images]);
  const go = (d) => setI((x) => (x + d + n) % n);
  useEffect(() => { // keep the active thumbnail centred inside the strip
    const s = strip.current, el = s && s.children[i]; if (!el) return;
    if (desktop()) s.scrollTo({ top: el.offsetTop - s.clientHeight / 2 + el.clientHeight / 2, behavior: 'smooth' });
    else s.scrollTo({ left: el.offsetLeft - s.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [i]);
  useEffect(() => { if (n > 1) { const a = new Image(); a.src = img(images[(i + 1) % n]); } }, [i, images]); // eslint-disable-line
  useEffect(() => {
    if (!open) return;
    const k = (e) => { if (e.key === 'Escape') setOpen(false); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open, n]); // eslint-disable-line
  const nudge = (d) => { const s = strip.current; if (s) s.scrollBy(desktop() ? { top: d * 320, behavior: 'smooth' } : { left: d * 320, behavior: 'smooth' }); };
  const stop = (f) => (e) => { e.stopPropagation(); f(); };
  const arrow = 'absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white';
  return (
    <div className="flex flex-col gap-3 md:flex-row md:gap-4">
      {n > 1 && (
        <div className="relative order-2 md:order-1 md:w-20 md:shrink-0">
          {n > 6 && <button type="button" onClick={() => nudge(-1)} aria-label="Scroll thumbnails back" className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/95 p-1 shadow md:left-1/2 md:top-1 md:-translate-x-1/2 md:translate-y-0"><ChevronLeft size={16} className="md:hidden" /><ChevronUp size={16} className="hidden md:block" /></button>}
          <div ref={strip} className="no-scrollbar relative flex gap-2 overflow-auto md:max-h-[520px] md:flex-col" aria-label="Product images">
            {images.map((s, k) => <button type="button" key={s + k} onClick={() => setI(k)} aria-label={`Image ${k + 1} of ${n}`} aria-current={k === i} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 md:h-20 md:w-20 ${k === i ? 'border-maroon' : 'border-transparent opacity-75 hover:opacity-100'}`}><img src={img(s)} alt="" loading="lazy" className="h-full w-full object-cover" /></button>)}
          </div>
          {n > 6 && <button type="button" onClick={() => nudge(1)} aria-label="Scroll thumbnails forward" className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/95 p-1 shadow md:bottom-1 md:left-1/2 md:right-auto md:top-auto md:-translate-x-1/2 md:translate-y-0"><ChevronRight size={16} className="md:hidden" /><ChevronDown size={16} className="hidden md:block" /></button>}
        </div>
      )}
      <div className="order-1 min-w-0 flex-1 md:order-2">
        <div className="relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl border bg-stone-50" onClick={() => setOpen(true)}
          onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }} onMouseLeave={() => setZoom(null)}
          onTouchStart={(e) => setX0(e.touches[0].clientX)} onTouchEnd={(e) => { if (x0 != null) { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); } setX0(null); }}>
          <img src={img(images[i])} alt={name} className="h-full w-full object-cover transition-transform duration-200" style={zoom ? { transform: 'scale(2)', transformOrigin: zoom } : undefined} />
          {n > 1 && <>
            <button type="button" onClick={stop(() => go(-1))} aria-label="Previous image" className={`${arrow} left-2`}><ChevronLeft size={20} /></button>
            <button type="button" onClick={stop(() => go(1))} aria-label="Next image" className={`${arrow} right-2`}><ChevronRight size={20} /></button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">{i + 1} / {n}</span>
          </>}
        </div>
      </div>
      {open && createPortal(
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90" role="dialog" aria-modal="true" aria-label={name} onClick={() => setOpen(false)}>
          <button type="button" onClick={stop(() => setOpen(false))} aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"><X /></button>
          {n > 1 && <button type="button" onClick={stop(() => go(-1))} aria-label="Previous image" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"><ChevronLeft /></button>}
          <img src={img(images[i])} alt={name} className="max-h-[88vh] max-w-[92vw] object-contain" onClick={(e) => e.stopPropagation()} />
          {n > 1 && <button type="button" onClick={stop(() => go(1))} aria-label="Next image" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"><ChevronRight /></button>}
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-3 py-1 text-sm text-white">{i + 1} / {n}</span>
        </div>, document.body)}
    </div>
  );
}

export default function Product() {
  const { slug } = useParams(); const nav = useNavigate(); const { add, wish, toggleWish, user, notify, settings: s } = useApp();
  const [d, setD] = useState(null); const [err, setErr] = useState(false); const [vid, setVid] = useState(''); const [qty, setQty] = useState(1); const [tab, setTab] = useState('desc'); const [rv, setRv] = useState({ name: '', rating: 5, comment: '' });
  const load = () => api.get('/products/' + slug).then((r) => { setD(r.data); setVid(''); setQty(1); const p = r.data.product; const rec = JSON.parse(localStorage.getItem('recent') || '[]').filter((x) => x._id !== p._id); localStorage.setItem('recent', JSON.stringify([{ _id: p._id, name: p.name, slug: p.slug, images: p.images?.slice(0, 2), price: p.price, mrp: p.mrp, brand: p.brand && { name: p.brand.name }, stock: p.stock, rating: p.rating, numReviews: p.numReviews, variants: p.variants }, ...rec].slice(0, 10))); }).catch(() => setErr(true));
  useEffect(() => { setD(null); setErr(false); load(); }, [slug]); // eslint-disable-line
  const p = d?.product;
  useMeta(p && `${p.name} | ${p.brand?.name || ''}`.trim(), p?.description?.slice(0, 155), p?.images?.[0]);
  useEffect(() => {
    if (!p) return; const el = document.createElement('script'); el.type = 'application/ld+json';
    el.text = JSON.stringify([{ '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: p.images.map(img), description: p.description, sku: p.sku, brand: p.brand && { '@type': 'Brand', name: p.brand.name }, offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: window.location.href }, ...(p.numReviews ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.numReviews } } : {}) },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ name: 'Home', url: '/' }, ...(p.category ? [{ name: p.category.name, url: '/category/' + p.category.slug }] : []), { name: p.name, url: '/product/' + p.slug }].map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: window.location.origin + x.url })) }]);
    document.head.appendChild(el); return () => el.remove();
  }, [p]);
  if (err) return <Empty title="Product not found"><Link to="/shop" className="btn btn-primary">Continue shopping</Link></Empty>;
  if (!d) return <Spinner />;
  const v = p.variants.find((x) => x._id === vid) || null; const price = v?.price || p.price; const stock = v ? v.stock : p.stock; const liked = wish.includes(String(p._id));
  const dc = disc({ mrp: p.mrp, price });
  const buy = () => { if (p.variants.length && !v) return notify('Choose an option first', 'err'); add(p, qty, v); nav('/cart'); };
  const submitReview = async (e) => { e.preventDefault(); try { const r = await api.post(`/products/${p._id}/reviews`, rv); notify(r.data.message); setRv({ name: '', rating: 5, comment: '' }); } catch (x) { notify(errMsg(x), 'err'); } };
  const fbt = d.related.slice(0, 2).filter((x) => x.stock > 0 && !x.variants?.length);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
      <nav className="mb-4 text-xs text-stone-500"><Link to="/">Home</Link> / {p.category && <><Link to={`/category/${p.category.slug}`}>{p.category.name}</Link> / </>}<span className="text-stone-800">{p.name}</span></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <Gallery images={p.images?.length ? p.images : ['']} name={p.name} />
        <div>
          {p.brand && <Link to={`/brand/${p.brand.slug}`} className="text-xs font-bold uppercase tracking-[0.2em] text-masala hover:underline">{p.brand.name}</Link>}
          <h1 className="mt-1 text-3xl leading-tight text-maroon sm:text-4xl">{p.name}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm">{p.numReviews > 0 ? <Stars value={p.rating} n={p.numReviews} /> : <span className="text-stone-400">No reviews yet</span>}{p.sku && <span className="text-stone-400">SKU: {p.sku}</span>}</div>
          <div className="mt-4 flex items-baseline gap-3"><span className="font-display text-4xl font-bold text-maroon">{inr(price)}</span>{p.mrp > price && <><span className="text-lg text-stone-400 line-through">{inr(p.mrp)}</span><span className="rounded-full bg-maroon px-2 py-0.5 text-xs font-semibold text-white">{dc}% off</span></>}</div>
          <p className="mt-1 text-xs text-stone-500">Inclusive of all taxes</p>
          {p.highlights?.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-stone-700">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
          {p.variants.length > 0 && <div className="mt-5"><p className="mb-2 text-sm font-semibold">Option</p><div className="flex flex-wrap gap-2">{p.variants.map((x) => <button key={x._id} disabled={x.stock <= 0} onClick={() => { setVid(x._id); setQty(1); }} className={`rounded-full border px-4 py-1.5 text-sm disabled:line-through disabled:opacity-40 ${vid === x._id ? 'border-maroon bg-maroon text-white' : 'hover:border-maroon'}`}>{x.label}</button>)}</div></div>}
          <p className={`mt-4 text-sm font-medium ${stock > 0 ? 'text-green-700' : 'text-red-600'}`}>{p.variants.length && !v ? (p.stock > 0 ? 'In stock' : 'Out of stock') : stock > 0 ? (stock <= 5 ? `Only ${stock} left` : 'In stock') : 'Out of stock'}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border"><button aria-label="Decrease" className="p-2.5" onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={16} /></button><span className="w-8 text-center text-sm">{qty}</span><button aria-label="Increase" className="p-2.5" onClick={() => setQty(Math.min(stock || 1, qty + 1))}><Plus size={16} /></button></div>
            <button disabled={stock <= 0 && !(p.variants.length && !v && p.stock > 0)} onClick={() => add(p, qty, v)} className="btn btn-primary flex-1 sm:flex-none">Add to cart</button>
            <button disabled={stock <= 0 && !(p.variants.length && !v && p.stock > 0)} onClick={buy} className="btn btn-gold flex-1 sm:flex-none">Buy now</button>
            <button onClick={() => toggleWish(p._id)} aria-label="Wishlist" className="rounded-full border p-2.5 text-maroon"><Heart size={18} fill={liked ? 'currentColor' : 'none'} /></button>
          </div>
          <div className="mt-6 grid gap-3 text-sm text-stone-600 sm:grid-cols-2"><div className="flex gap-2"><Truck size={18} className="shrink-0 text-maroon" />{s.shippingInfo || 'Fast delivery across India'}</div><div className="flex gap-2"><RotateCcw size={18} className="shrink-0 text-maroon" />{s.returnInfo || 'Easy returns'}</div></div>
        </div>
      </div>
      <SetContents p={p} />
      <div className="mt-10"><div className="no-scrollbar flex gap-6 overflow-x-auto whitespace-nowrap border-b">{[['desc', 'Description'], ['specs', 'Specifications'], ['ship', 'Shipping & returns'], ['rev', `Reviews (${d.reviews.length})`]].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`-mb-px border-b-2 py-3 text-sm font-medium ${tab === k ? 'border-maroon text-maroon' : 'border-transparent text-stone-500'}`}>{l}</button>)}</div>
        <div className="py-5 text-sm text-stone-700">
          {tab === 'desc' && <p className="max-w-3xl whitespace-pre-line">{p.description || 'No description provided.'}</p>}
          {tab === 'specs' && (p.specs?.length ? <table className="w-full max-w-xl text-left"><tbody>{p.specs.map((x, i) => <tr key={i} className="border-b"><th className="w-1/3 py-2 font-medium">{x.k}</th><td>{x.v}</td></tr>)}</tbody></table> : <p>No specifications listed.</p>)}
          {tab === 'ship' && <div className="max-w-2xl space-y-3"><p><b>Shipping:</b> {s.shippingInfo}</p><p><b>Returns:</b> {s.returnInfo}</p></div>}
          {tab === 'rev' && <div className="grid gap-8 md:grid-cols-2"><div className="space-y-4">{d.reviews.length === 0 && <p>No reviews yet. Be the first to review this product.</p>}{d.reviews.map((r) => <div key={r._id} className="border-b pb-3"><Stars value={r.rating} /><p className="mt-1">{r.comment}</p><p className="mt-1 text-xs text-stone-500">{r.name} · {new Date(r.createdAt).toLocaleDateString('en-IN')}</p></div>)}</div>
            <div><form onSubmit={submitReview} className="card space-y-3 p-4"><p className="font-semibold">Write a review</p><input required minLength={2} maxLength={60} className="input" placeholder="Your name" value={rv.name} onChange={(e) => setRv({ ...rv, name: e.target.value })} /><select className="input" value={rv.rating} onChange={(e) => setRv({ ...rv, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select><textarea required minLength={5} maxLength={1000} className="input" rows={4} placeholder="Share your experience" value={rv.comment} onChange={(e) => setRv({ ...rv, comment: e.target.value })} /><button className="btn btn-primary">Submit review</button></form></div></div>}
        </div></div>
      {fbt.length > 0 && <section className="mt-6 card p-5"><h2 className="text-xl text-maroon">Frequently bought together</h2><div className="mt-4 flex flex-wrap items-center gap-4">{[p, ...fbt].map((x, i) => <div key={x._id} className="flex items-center gap-4">{i > 0 && <Plus size={18} />}<Link to={`/product/${x.slug}`} className="w-28 text-center text-xs"><img src={img(x.images?.[0])} alt="" className="mx-auto h-20 w-20 rounded-lg object-cover" /><span className="mt-1 line-clamp-2 block">{x.name}</span><b className="text-maroon">{inr(x.price)}</b></Link></div>)}<button className="btn btn-primary ml-auto" onClick={() => { if (p.variants.length && !v) return notify('Choose an option first', 'err'); add(p, 1, v); fbt.forEach((x) => add(x)); }}>Add all · {inr(price + fbt.reduce((a, x) => a + x.price, 0))}</button></div></section>}
      {d.related.length > 0 && <section className="mt-10"><h2 className="mb-4 text-2xl text-maroon">Related products</h2><Grid items={d.related.slice(0, 4)} /></section>}
      {stock > 0 && <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-white p-3 md:hidden"><div className="flex-1"><p className="text-xs text-stone-500">Price</p><p className="font-semibold text-maroon">{inr(price)}</p></div><button onClick={() => add(p, qty, v)} className="btn btn-primary">Add to cart</button><button onClick={buy} className="btn btn-gold">Buy now</button></div>}
    </div>
  );
}
