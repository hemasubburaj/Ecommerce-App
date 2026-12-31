import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import api from '../api';
import { Empty, Grid, Spinner, useMeta } from '../components';

export default function Shop() {
  const { slug, brandSlug } = useParams(); const [sp, setSp] = useSearchParams(); const [data, setData] = useState(null); const [cats, setCats] = useState([]); const [brands, setBrands] = useState([]); const [drawer, setDrawer] = useState(false);
  const [price, setPrice] = useState({ min: sp.get('minPrice') || '', max: sp.get('maxPrice') || '' });
  const catSlug = slug || sp.get('category') || ''; const brandF = brandSlug ? [brandSlug] : (sp.get('brand') || '').split(',').filter(Boolean);
  const params = { q: sp.get('q') || undefined, category: catSlug || undefined, brand: brandF.join(',') || undefined, minPrice: sp.get('minPrice') || undefined, maxPrice: sp.get('maxPrice') || undefined, rating: sp.get('rating') || undefined, inStock: sp.get('inStock') || undefined, discount: sp.get('discount') || undefined, tag: sp.get('tag') || undefined, sort: sp.get('sort') || 'newest', page: sp.get('page') || 1 };
  const key = JSON.stringify(params);
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data)); api.get('/brands').then((r) => setBrands(r.data)); }, []);
  useEffect(() => { setData(null); api.get('/products', { params }).then((r) => setData(r.data)).catch(() => setData({ items: [], total: 0, pages: 0 })); }, [key]); // eslint-disable-line
  const cur = cats.find((c) => c.slug === catSlug); const title = sp.get('q') ? `Results for “${sp.get('q')}”` : brandSlug ? brands.find((b) => b.slug === brandSlug)?.name || 'Brand' : cur?.name || 'All products';
  useMeta(`${title} | Shop`, `Browse ${title}`);
  const set = (k, v) => { const n = new URLSearchParams(sp); if (v === '' || v == null || v === false) n.delete(k); else n.set(k, v); n.delete('page'); setSp(n); };
  const toggleBrand = (s) => { const l = brandF.includes(s) ? brandF.filter((x) => x !== s) : [...brandF, s]; set('brand', l.join(',')); };
  const top = cats.filter((c) => !c.parent);
  const Filters = (
    <div className="space-y-6 text-sm">
      <div><p className="mb-2 font-semibold">Categories</p><ul className="space-y-1"><li><Link to="/shop" className={!catSlug ? 'font-semibold text-maroon' : ''}>All</Link></li>{top.map((c) => <li key={c._id}><Link to={`/category/${c.slug}`} className={catSlug === c.slug ? 'font-semibold text-maroon' : ''}>{c.name}</Link>{cats.filter((k) => String(k.parent) === String(c._id)).length > 0 && (catSlug === c.slug || cats.find((k) => k.slug === catSlug)?.parent === c._id) && <ul className="ml-3 mt-1 space-y-1">{cats.filter((k) => String(k.parent) === String(c._id)).map((k) => <li key={k._id}><Link to={`/category/${k.slug}`} className={catSlug === k.slug ? 'font-semibold text-maroon' : 'text-stone-600'}>{k.name}</Link></li>)}</ul>}</li>)}</ul></div>
      <div><p className="mb-2 font-semibold">Price (₹)</p><div className="flex items-center gap-2"><input className="input" type="number" min="0" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} /><input className="input" type="number" min="0" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} /></div><button className="btn btn-outline mt-2 w-full !py-1.5" onClick={() => { const n = new URLSearchParams(sp); price.min ? n.set('minPrice', price.min) : n.delete('minPrice'); price.max ? n.set('maxPrice', price.max) : n.delete('maxPrice'); n.delete('page'); setSp(n); }}>Apply</button></div>
      {!brandSlug && brands.length > 0 && <div><p className="mb-2 font-semibold">Brand</p>{brands.map((b) => <label key={b._id} className="flex items-center gap-2 py-0.5"><input type="checkbox" checked={brandF.includes(b.slug)} onChange={() => toggleBrand(b.slug)} />{b.name}</label>)}</div>}
      <div><p className="mb-2 font-semibold">Rating</p>{[4, 3].map((r) => <label key={r} className="flex items-center gap-2 py-0.5"><input type="radio" name="rating" checked={sp.get('rating') === String(r)} onChange={() => set('rating', r)} />{r}★ & above</label>)}<button className="mt-1 text-xs text-maroon" onClick={() => set('rating', '')}>Clear</button></div>
      <div><p className="mb-2 font-semibold">Availability</p><label className="flex items-center gap-2"><input type="checkbox" checked={sp.get('inStock') === '1'} onChange={(e) => set('inStock', e.target.checked ? '1' : '')} />In stock only</label></div>
      <div><p className="mb-2 font-semibold">Discount</p><select className="input" value={sp.get('discount') || ''} onChange={(e) => set('discount', e.target.value)}><option value="">Any</option>{[10, 20, 30, 40].map((d) => <option key={d} value={d}>{d}% or more</option>)}</select></div>
      <div><p className="mb-2 font-semibold">Product type</p><select className="input" value={sp.get('tag') || ''} onChange={(e) => set('tag', e.target.value)}><option value="">All</option><option value="bestseller">Best sellers</option><option value="trending">Trending</option><option value="new">New</option><option value="combo">Combos</option></select></div>
      <button className="btn btn-outline w-full" onClick={() => { setPrice({ min: '', max: '' }); setSp(sp.get('q') ? { q: sp.get('q') } : {}); }}>Clear all filters</button>
    </div>);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
      <nav className="mb-3 text-xs text-stone-500"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link>{cur && <> / <span className="text-stone-800">{cur.name}</span></>}</nav>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl text-maroon">{title}</h1>{data && <p className="text-sm text-stone-500">{data.total} products</p>}</div>
        <div className="flex gap-2"><button className="btn btn-outline lg:hidden" onClick={() => setDrawer(true)}><SlidersHorizontal size={16} />Filters</button>
          <select aria-label="Sort" className="input !w-auto" value={params.sort} onChange={(e) => set('sort', e.target.value)}><option value="newest">Newest</option><option value="popular">Popularity</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="rating">Top rated</option></select></div></div>
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">{Filters}</aside>
        <div>{!data ? <Spinner /> : data.items.length === 0 ? <Empty title="No products found" text="Try different keywords or remove some filters."><Link to="/shop" className="btn btn-primary">Browse all products</Link></Empty> : <>
          <Grid items={data.items} />
          {data.pages > 1 && <div className="mt-8 flex flex-wrap justify-center gap-2">{Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => <button key={n} onClick={() => { const x = new URLSearchParams(sp); x.set('page', n); setSp(x); window.scrollTo(0, 0); }} className={`h-9 w-9 rounded-full border text-sm ${data.page === n ? 'border-maroon bg-maroon text-white' : 'hover:border-maroon'}`}>{n}</button>)}</div>}</>}</div>
      </div>
      {drawer && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} /><div className="absolute right-0 top-0 h-full w-80 max-w-[90%] overflow-auto bg-white p-5"><div className="mb-4 flex justify-between"><b>Filters</b><button onClick={() => setDrawer(false)} aria-label="Close"><X /></button></div>{Filters}<button className="btn btn-primary mt-5 w-full" onClick={() => setDrawer(false)}>Show results</button></div></div>}
    </div>
  );
}

export function CollectionPage() {
  const { id } = useParams(); const [c, setC] = useState(null); const [err, setErr] = useState(false);
  useEffect(() => { api.get('/collections/' + id).then((r) => setC(r.data)).catch(() => setErr(true)); }, [id]);
  useMeta(c?.title, c?.description);
  if (err) return <Empty title="Collection not found"><Link to="/shop" className="btn btn-primary">Browse products</Link></Empty>;
  if (!c) return <Spinner />;
  return <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12"><h1 className="text-3xl text-maroon">{c.title}</h1><p className="mb-6 mt-1 text-stone-500">{c.description}</p>{c.products?.length ? <Grid items={c.products} /> : <Empty title="No products in this collection yet" />}</div>;
}
