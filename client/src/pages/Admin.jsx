import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, Award, Image, Video, Layers, ShoppingBag, Users, Ticket, Star, Settings as Cog, Upload, KeyRound } from 'lucide-react';
import api, { errMsg, img, inr } from '../api';
import { useApp } from '../ctx';
import { Spinner } from '../components';

const getP = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setP = (o, p, v) => { const [h, ...t] = p.split('.'); return { ...o, [h]: t.length ? setP(o[h] || {}, t.join('.'), v) : v }; };
const idOf = (x) => (x && x._id) || x || '';
const toForm = (f, v) => { switch (f.t) { case 'setbuilder': return (v || []).map((g) => ({ group: g.group || '', items: (g.items || []).map((i) => ({ name: i.name || '', qty: i.qty || 1, ref: i.ref || i.image || '' })) })); case 'setitems': return (v || []).map((g) => `# ${g.group}\n` + (g.items || []).map((i) => `${i.name} | ${i.qty || 1}${i.ref ? ' | ' + i.ref : i.image ? ' | ' + i.image : ''}`).join('\n')).join('\n\n'); case 'lines': case 'images': return (v || []).join('\n'); case 'kv': return (v || []).map((s) => `${s.k}: ${s.v}`).join('\n'); case 'variants': return (v || []).map((s) => `${s.label}|${s.price ?? ''}|${s.stock ?? 0}`).join('\n'); case 'stats': return (v || []).map((s) => `${s.label}|${s.value}`).join('\n'); case 'ref': return idOf(v); case 'refs': return (v || []).map(idOf); case 'slots': return (v || []).map((s) => ({ label: s.label, options: (s.options || []).map(idOf), defaultProduct: idOf(s.defaultProduct) })); case 'date': return v ? String(v).slice(0, 10) : ''; default: return v ?? (f.t === 'check' ? false : ''); } };
const L = (s) => String(s).split('\n').map((x) => x.trim()).filter(Boolean);
const fromForm = (f, v) => { switch (f.t) { case 'setbuilder': return (v || []).map((g) => ({ group: String(g.group || '').trim(), items: (g.items || []).filter((i) => i.name && i.name.trim()).map((i) => ({ name: i.name.trim(), qty: parseInt(i.qty, 10) || 1, ref: i.ref || '' })) })).filter((g) => g.items.length); case 'setitems': { const gs = []; let cur = null; L(v).forEach((ln) => { if (ln.startsWith('#')) { cur = { group: ln.replace(/^#+\s*/, ''), items: [] }; gs.push(cur); return; } if (!cur) { cur = { group: '', items: [] }; gs.push(cur); } const [name, qty, ref] = ln.split('|').map((x) => x.trim()); if (name) cur.items.push({ name, qty: parseInt(qty, 10) || 1, ref: ref || '' }); }); return gs; } case 'lines': case 'images': return L(v); case 'kv': return L(v).map((x) => { const i = x.indexOf(':'); return { k: x.slice(0, i).trim(), v: x.slice(i + 1).trim() }; }).filter((x) => x.k); case 'variants': return L(v).map((x) => { const [label, price, stock] = x.split('|'); return { label: label.trim(), price: price ? Number(price) : undefined, stock: Number(stock) || 0 }; }); case 'stats': return L(v).map((x) => { const [label, value] = x.split('|'); return { label: label.trim(), value: (value || '').trim() }; }); case 'number': return v === '' ? undefined : Number(v); default: return v; } };

async function upload(files) {
  // any number of files: natural file-name order (1, 2, ... 10, 11), sent 10 at a time
  const arr = [...files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); const urls = [];
  for (let i = 0; i < arr.length; i += 10) { const fd = new FormData(); arr.slice(i, i + 10).forEach((f) => fd.append('files', f)); urls.push(...(await api.post('/upload', fd)).data.urls); }
  return urls;
}

const prettyName = (n) => n.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase());
const IS_URL = /^(https?:|\/uploads\/)/;

function SetBuilder({ v, set, refs }) {
  const groups = v || []; const [busy, setBusy] = useState(''); const [pick, setPick] = useState(null); const [sel, setSel] = useState({}); const [q, setQ] = useState(''); const [paste, setPaste] = useState('');
  const prods = refs.products || [];
  const thumb = (ref) => (!ref ? '' : IS_URL.test(ref) ? ref : ((prods.find((p) => p.sku === ref || p.slug === ref) || {}).images || [])[0] || '');
  const upG = (gi, fn) => set(groups.map((g, k) => (k === gi ? fn(g) : g)));
  const upI = (gi, ii, p) => upG(gi, (g) => ({ ...g, items: g.items.map((it, k) => (k === ii ? { ...it, ...p } : it)) }));
  const addFiles = async (gi, list) => {
    const files = [...list].filter((f) => f.type.startsWith('image/')).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); if (!files.length) return;
    setBusy(`Uploading ${files.length} photo${files.length > 1 ? 's' : ''}…`);
    try { const urls = await upload(files); upG(gi, (g) => ({ ...g, items: [...g.items, ...files.map((f, k) => ({ name: prettyName(f.name), qty: 1, ref: urls[k] }))] })); } catch (x) { alert(errMsg(x)); }
    setBusy('');
  };
  const changePhoto = async (gi, ii, list) => { if (!list.length) return; setBusy('Uploading photo…'); try { const [u] = await upload(list); upI(gi, ii, { ref: u }); } catch (x) { alert(errMsg(x)); } setBusy(''); };
  const addPicked = (gi) => { const chosen = prods.filter((p) => sel[p._id]); upG(gi, (g) => ({ ...g, items: [...g.items, ...chosen.map((p) => ({ name: p.name, qty: 1, ref: p.sku || p.slug }))] })); setSel({}); setPick(null); };
  const addPasted = (gi) => { const items = paste.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [name, qty] = l.split('|').map((x) => x.trim()); return { name, qty: parseInt(qty, 10) || 1, ref: '' }; }); upG(gi, (g) => ({ ...g, items: [...g.items, ...items] })); setPaste(''); };
  const list = prods.filter((p) => p.active && p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      {busy && <p className="rounded-lg bg-gold-soft p-2 text-sm font-medium">{busy}</p>}
      {groups.map((g, gi) => {
        const pcs = g.items.reduce((a, i) => a + (parseInt(i.qty, 10) || 1), 0);
        return (
          <div key={gi} className="rounded-xl border border-[#E8D7DE] bg-white p-3" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(gi, e.dataTransfer.files); }}>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <input className="input !w-auto min-w-[200px] flex-1 font-semibold" placeholder="Group name, e.g. Pooja Items" value={g.group} onChange={(e) => upG(gi, (x) => ({ ...x, group: e.target.value }))} />
              <span className="text-xs text-stone-500">{g.items.length} items · {pcs} pcs</span>
              <button type="button" className="btn btn-outline !py-1.5" onClick={() => document.getElementById(`sb-${gi}`).click()}>Upload photos</button>
              <input id={`sb-${gi}`} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(gi, e.target.files); e.target.value = ''; }} />
              <button type="button" className="btn btn-outline !py-1.5" onClick={() => { setPick(pick === gi ? null : gi); setSel({}); }}>From my products</button>
              <button type="button" className="text-sm font-semibold text-red-600" onClick={() => confirm('Remove this whole group?') && set(groups.filter((_, k) => k !== gi))}>Remove group</button>
            </div>
            <p className="mb-2 text-xs text-stone-500">Select or drag many photos here at once. Each photo becomes an item named from its file name. Then fix the names and quantities.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {g.items.map((it, ii) => (
                <div key={ii} className="flex items-center gap-2 rounded-lg border p-2">
                  <button type="button" title="Change photo" onClick={() => document.getElementById(`sbp-${gi}-${ii}`).click()} className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">{thumb(it.ref) ? <img src={img(thumb(it.ref))} alt="" className="h-full w-full object-cover" /> : <span className="text-[10px] text-stone-400">+ photo</span>}</button>
                  <input id={`sbp-${gi}-${ii}`} type="file" accept="image/*" className="hidden" onChange={(e) => { changePhoto(gi, ii, e.target.files); e.target.value = ''; }} />
                  <input className="input" placeholder="Item name" value={it.name} onChange={(e) => upI(gi, ii, { name: e.target.value })} />
                  <input type="number" min="1" aria-label="Quantity" className="input !w-16" value={it.qty} onChange={(e) => upI(gi, ii, { qty: e.target.value })} />
                  <button type="button" aria-label="Remove item" className="px-1 text-red-600" onClick={() => upG(gi, (x) => ({ ...x, items: x.items.filter((_, k) => k !== ii) }))}>✕</button>
                </div>))}
            </div>
            <div className="mt-2 flex flex-wrap gap-4">
              <button type="button" onClick={() => upG(gi, (x) => ({ ...x, items: [...x.items, { name: '', qty: 1, ref: '' }] }))} className="text-sm font-semibold text-maroon">+ Add one item</button>
              <details className="text-sm"><summary className="cursor-pointer font-semibold text-maroon">Paste a list of names</summary><textarea className="input mt-2" rows={4} placeholder={'One item per line. Optional quantity after a bar:\nKuthu Vilakku | 2\nPooja Plate'} value={paste} onChange={(e) => setPaste(e.target.value)} /><button type="button" className="btn btn-outline mt-2 !py-1.5" onClick={() => addPasted(gi)}>Add these items</button></details>
            </div>
            {pick === gi && (
              <div className="mt-3 rounded-lg border bg-stone-50 p-3"><input className="input mb-2" placeholder="Search your products" value={q} onChange={(e) => setQ(e.target.value)} />
                <div className="max-h-56 space-y-1 overflow-auto">{list.map((p) => <label key={p._id} className="flex cursor-pointer items-center gap-2 rounded p-1 text-sm hover:bg-white"><input type="checkbox" checked={!!sel[p._id]} onChange={(e) => setSel({ ...sel, [p._id]: e.target.checked })} /><img src={img(p.images && p.images[0])} alt="" className="h-8 w-8 rounded object-cover" />{p.name}</label>)}{!list.length && <p className="text-sm text-stone-500">No products found.</p>}</div>
                <button type="button" className="btn btn-primary mt-2 !py-1.5" onClick={() => addPicked(gi)}>Add {Object.values(sel).filter(Boolean).length} selected</button></div>)}
          </div>);
      })}
      <button type="button" className="btn btn-outline" onClick={() => set([...groups, { group: '', items: [] }])}>+ Add group</button>
    </div>
  );
}

function Field({ f, v, set, refs }) {
  const [busy, setBusy] = useState(false); const up = async (e, multi) => { setBusy(true); try { const u = await upload(e.target.files); set(multi ? (v ? v + '\n' : '') + u.join('\n') : u[0]); } catch (x) { alert(errMsg(x)); } setBusy(false); e.target.value = ''; };
  switch (f.t) {
    case 'textarea': case 'lines': case 'kv': case 'variants': case 'stats': case 'setitems': return <textarea className="input" rows={f.t === 'setitems' ? 16 : f.t === 'textarea' ? 4 : 3} value={v} onChange={(e) => set(e.target.value)} />;
    case 'number': return <input type="number" step="any" className="input" value={v} onChange={(e) => set(e.target.value)} />;
    case 'date': return <input type="date" className="input" value={v} onChange={(e) => set(e.target.value)} />;
    case 'check': return <input type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} />;
    case 'select': return <select className="input" value={v} onChange={(e) => set(e.target.value)}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>;
    case 'ref': return <select className="input" value={v} onChange={(e) => set(e.target.value)}><option value="">— none —</option>{(refs[f.ref] || []).map((r) => <option key={r._id} value={r._id}>{r.name || r.title}</option>)}</select>;
    case 'refs': return <select multiple className="input h-40" value={v} onChange={(e) => set([...e.target.selectedOptions].map((o) => o.value))}>{(refs[f.ref] || []).map((r) => <option key={r._id} value={r._id}>{r.name || r.title}</option>)}</select>;
    case 'image': case 'file': return <div className="space-y-2">{v && f.t === 'image' && <img src={img(v)} alt="" className="h-20 rounded-lg border object-cover" />}<input className="input" placeholder="URL or upload below" value={v} onChange={(e) => set(e.target.value)} /><input type="file" accept={f.t === 'image' ? 'image/*' : 'video/*'} onChange={(e) => up(e, false)} />{busy && <span className="text-xs">Uploading…</span>}</div>;
    case 'images': return <div className="space-y-2"><textarea className="input" rows={3} placeholder="One image URL per line (or use the upload button below)" value={v} onChange={(e) => set(e.target.value)} /><input type="file" accept="image/*" multiple onChange={(e) => up(e, true)} />{busy && <span className="text-xs">Uploading…</span>}</div>;
    case 'setbuilder': return <SetBuilder v={v} set={set} refs={refs} />;
    case 'slots': {
      const arr = v || []; const upd = (i, p) => set(arr.map((s, k) => (k === i ? { ...s, ...p } : s)));
      return <div className="space-y-3">{arr.map((s, i) => <div key={i} className="space-y-2 rounded-lg border p-3"><div className="flex gap-2"><input className="input" placeholder="Slot name, e.g. Lunch box" value={s.label} onChange={(e) => upd(i, { label: e.target.value })} /><button type="button" className="text-red-600" onClick={() => set(arr.filter((_, k) => k !== i))}>Remove</button></div>
        <select multiple className="input h-36" value={s.options || []} onChange={(e) => upd(i, { options: [...e.target.selectedOptions].map((o) => o.value) })}>{(refs.products || []).filter((p) => p.active && !p.variants?.length).map((p) => <option key={p._id} value={p._id}>{p.name} · {inr(p.price)}</option>)}</select><label className="block text-xs font-medium">Default item (shown first, included in the standard price)<select className="input mt-1" value={s.defaultProduct || ''} onChange={(e) => upd(i, { defaultProduct: e.target.value })}><option value="">First selected product</option>{(s.options || []).map((pid) => (refs.products || []).find((p) => p._id === pid)).filter(Boolean).map((p) => <option key={p._id} value={p._id}>{p.name} · {inr(p.price)}</option>)}</select></label><p className="text-xs text-stone-500">Select every alternative the customer may swap to (e.g. 3-door, 2-door and single-door wardrobe). Ctrl/Cmd-click to select several.</p></div>)}
        <button type="button" className="btn btn-outline" onClick={() => set([...arr, { label: '', options: [] }])}>+ Add slot</button></div>;
    }
    default: return <input className="input" value={v} onChange={(e) => set(e.target.value)} />;
  }
}

function FormModal({ fields, initial, onSave, onClose, refs, title }) {
  const [s, setS] = useState(() => { let o = { ...initial }; fields.forEach((f) => { o = setP(o, f.k, toForm(f, getP(initial, f.k) ?? f.def)); }); return o; }); const [busy, setBusy] = useState(false);
  const submit = async (e) => { e.preventDefault(); setBusy(true); let o = { ...initial }; fields.forEach((f) => { o = setP(o, f.k, fromForm(f, getP(s, f.k))); }); try { await onSave(o); } catch (x) { alert(errMsg(x)); } setBusy(false); };
  return <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-auto bg-black/50 p-4"><form onSubmit={submit} className="my-8 w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6"><h3 className="text-xl text-maroon">{title}</h3>
    {fields.map((f) => <label key={f.k} className={`block text-sm ${f.t === 'check' ? 'flex items-center gap-2' : ''}`}><span className="mb-1 block font-medium">{f.l}{f.req && ' *'}</span>{f.h && <span className="mb-1 block text-xs text-stone-500">{f.h}</span>}<Field f={f} v={getP(s, f.k)} set={(v) => setS(setP(s, f.k, v))} refs={refs} /></label>)}
    <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="btn btn-outline">Cancel</button><button disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save'}</button></div></form></div>;
}

const A = { k: 'active', l: 'Active', t: 'check', def: true }, O = { k: 'order', l: 'Display order', t: 'number', def: 0 };
const RES = {
  products: { label: 'Products', url: '/products', q: '?all=1&limit=200', items: (d) => d.items, cols: [['Image', (p) => <img src={img(p.images?.[0])} alt="" className="h-10 w-10 rounded object-cover" />], ['Name', (p) => p.name], ['Brand', (p) => p.brand?.name], ['Price', (p) => inr(p.price)], ['Stock', (p) => p.stock], ['Active', (p) => (p.active ? 'Yes' : 'No')]],
    fields: [{ k: 'name', l: 'Name', req: 1 }, { k: 'sku', l: 'SKU' }, { k: 'brand', l: 'Brand', t: 'ref', ref: 'brands' }, { k: 'category', l: 'Category', t: 'ref', ref: 'categories' }, { k: 'mrp', l: 'Original price (MRP)', t: 'number', req: 1 }, { k: 'price', l: 'Selling price', t: 'number', req: 1 }, { k: 'stock', l: 'Stock', t: 'number', def: 0, h: 'Ignored when variants are added (sum of variant stock is used).' }, { k: 'description', l: 'Description', t: 'textarea' }, { k: 'images', l: 'Images', t: 'images', h: 'First image is the main one; second shows on hover. Upload any number of photos at once; they are added in file-name order (1, 2, 3 ... 10, 11).' }, { k: 'videoUrl', l: 'Product video', t: 'file' }, { k: 'variants', l: 'Variants', t: 'variants', h: 'One per line: label|price|stock  e.g. 3-Tier|649|12' }, { k: 'specs', l: 'Specifications', t: 'kv', h: 'One per line: Name: Value' }, { k: 'tags', l: 'Tags', t: 'lines', h: 'bestseller, trending, new, combo (one per line)' }, { k: 'setContents', l: 'Set contents (for a combo / set with many items)', t: 'setbuilder', ref: 'products', def: [], h: 'Make a group (for example Pooja Items), then upload or drag in many photos at once. Every photo becomes an item named from its file name. Fix the names and quantities. You can also tick items from your existing products.' }, { k: 'highlights', l: 'Key features (bullets under the price)', t: 'lines' }, { k: 'idealFor', l: 'Ideal for', t: 'lines' }, { k: 'featured', l: 'Featured', t: 'check' }, A] },
  categories: { label: 'Categories', url: '/categories', q: '?all=1', cols: [['Image', (c) => c.image && <img src={img(c.image)} alt="" className="h-10 w-10 rounded object-cover" />], ['Name', (c) => c.name], ['Products', (c) => c.count], ['Order', (c) => c.order]], fields: [{ k: 'name', l: 'Name', req: 1 }, { k: 'parent', l: 'Parent category', t: 'ref', ref: 'categories', h: 'Leave empty for a top-level category' }, { k: 'image', l: 'Image', t: 'image' }, { k: 'description', l: 'Short description' }, O, A] },
  brands: { label: 'Brands', url: '/brands', q: '?all=1', cols: [['Logo', (b) => b.logo && <img src={img(b.logo)} alt="" className="h-8 object-contain" />], ['Name', (b) => b.name], ['Order', (b) => b.order], ['Active', (b) => (b.active ? 'Yes' : 'No')]], fields: [{ k: 'name', l: 'Name', req: 1 }, { k: 'logo', l: 'Logo (upload the official logo)', t: 'image' }, O, A] },
  banners: { label: 'Banners', url: '/banners', q: '?all=1', cols: [['Image', (b) => <img src={img(b.image)} alt="" className="h-10 w-20 rounded object-cover" />], ['Title', (b) => b.title], ['Link', (b) => b.link], ['Active', (b) => (b.active ? 'Yes' : 'No')]], fields: [{ k: 'image', l: 'Banner image (1600×600 works best)', t: 'image', req: 1 }, { k: 'title', l: 'Heading' }, { k: 'subtitle', l: 'Description' }, { k: 'buttonText', l: 'Button text', def: 'Shop Now' }, { k: 'link', l: 'Button link', def: '/shop' }, { k: 'startDate', l: 'Start date', t: 'date' }, { k: 'endDate', l: 'End date', t: 'date' }, O, A] },
  videos: { label: 'Videos', url: '/videos', q: '?all=1', cols: [['Title', (v) => v.title], ['Product', (v) => v.product?.name], ['Order', (v) => v.order], ['Active', (v) => (v.active ? 'Yes' : 'No')]], fields: [{ k: 'title', l: 'Title', req: 1 }, { k: 'videoUrl', l: 'Video: upload a file OR paste an Instagram / YouTube link', t: 'file', req: 1, h: 'Instagram: open the reel in a browser and copy the address, like https://www.instagram.com/reel/XXXXXXXX/ (the post must be public). YouTube links and Shorts also work. For links, upload a Thumbnail below, otherwise the product photo is used. BEST RESULT: upload the MP4 of your own reel (in the Instagram app open your reel, tap the three dots and choose Download / Save video). Then the video plays inside the card like a store reel.' }, { k: 'thumbnail', l: 'Thumbnail', t: 'image' }, { k: 'product', l: 'Product', t: 'ref', ref: 'products', req: 1 }, O, A] },
  collections: { label: 'Collections', url: '/collections', q: '?all=1', cols: [['Title', (c) => c.title], ['Type', (c) => c.type], ['Products', (c) => c.products?.length], ['Active', (c) => (c.active ? 'Yes' : 'No')]], fields: [{ k: 'title', l: 'Title', req: 1 }, { k: 'type', l: 'Type', t: 'select', options: ['combo', 'need'], def: 'need', h: 'combo = large homepage promo block; need = Shop by Need card' }, { k: 'description', l: 'Description', t: 'textarea' }, { k: 'image', l: 'Image', t: 'image' }, { k: 'includes', l: "What's included", t: 'lines', h: 'One item per line (combo only)' }, { k: 'products', l: 'Products (Ctrl/Cmd-click to select several)', t: 'refs', ref: 'products' }, O, A] },
  coupons: { label: 'Coupons', url: '/coupons', q: '?all=1', cols: [['Code', (c) => c.code], ['Discount', (c) => (c.type === 'percent' ? c.value + '%' : inr(c.value))], ['Min order', (c) => inr(c.minOrder)], ['Used', (c) => `${c.used}${c.usageLimit ? '/' + c.usageLimit : ''}`], ['Expiry', (c) => (c.expiry ? new Date(c.expiry).toLocaleDateString('en-IN') : '—')]], fields: [{ k: 'code', l: 'Code', req: 1 }, { k: 'type', l: 'Type', t: 'select', options: ['percent', 'fixed'], def: 'percent' }, { k: 'value', l: 'Value (% or ₹)', t: 'number', req: 1 }, { k: 'minOrder', l: 'Minimum order value (₹)', t: 'number', def: 0 }, { k: 'expiry', l: 'Expiry date', t: 'date' }, { k: 'usageLimit', l: 'Usage limit (0 = unlimited)', t: 'number', def: 0 }, A], noRefs: 1 },
  combos: { label: 'Combos', url: '/combos', q: '?all=1', cols: [['Title', (c) => c.title], ['Slots', (c) => c.slots?.map((s) => s.label).join(', ')], ['Discount', (c) => (c.discountType === 'percent' ? c.discountValue + '%' : inr(c.discountValue))], ['Active', (c) => (c.active ? 'Yes' : 'No')]], fields: [{ k: 'title', l: 'Combo name', req: 1 }, { k: 'description', l: 'Description', t: 'textarea' }, { k: 'image', l: 'Image', t: 'image' }, { k: 'discountType', l: 'Discount type', t: 'select', options: ['percent', 'fixed'], def: 'percent' }, { k: 'discountValue', l: 'Combo discount (% or ₹)', t: 'number', def: 0, h: 'Taken off the total of the products the customer picks.' }, { k: 'slots', l: 'Slots (what the customer chooses)', t: 'slots', ref: 'products', def: [] }, O, A] },
  reviews: { label: 'Reviews', url: '/reviews', q: '?all=1', cols: [['Product', (r) => r.product?.name], ['Rating', (r) => '★'.repeat(r.rating)], ['Comment', (r) => r.comment], ['By', (r) => r.name], ['Approved', (r) => (r.approved ? 'Yes' : 'Pending')]], fields: [{ k: 'approved', l: 'Approved (shown on the site)', t: 'check' }], noCreate: 1 },
};
const SETTINGS = [{ k: 'storeName', l: 'Store name' }, { k: 'tagline', l: 'Tagline / footer description' }, { k: 'logo', l: 'Logo', t: 'image' }, { k: 'phone', l: 'Phone' }, { k: 'email', l: 'Email' }, { k: 'address', l: 'Address', t: 'textarea' }, { k: 'whatsapp', l: 'WhatsApp number (with country code, digits only e.g. 919876543210)' }, { k: 'whatsappMessage', l: 'WhatsApp pre-filled message' }, { k: 'social.instagram', l: 'Instagram URL' }, { k: 'social.facebook', l: 'Facebook URL' }, { k: 'social.youtube', l: 'YouTube URL' }, { k: 'announcements', l: 'Announcement bar messages', t: 'lines', h: 'One per line' }, { k: 'popularSearches', l: 'Popular searches', t: 'lines' }, { k: 'freeShippingMin', l: 'Free shipping above (₹)', t: 'number' }, { k: 'shippingFee', l: 'Standard shipping fee (₹)', t: 'number' }, { k: 'expressFee', l: 'Express shipping fee (₹)', t: 'number' }, { k: 'codEnabled', l: 'Enable Cash on Delivery', t: 'check' }, { k: 'aboutTitle', l: 'About title' }, { k: 'aboutText', l: 'About / our story', t: 'textarea' }, { k: 'gallery', l: 'Store gallery images', t: 'images' }, { k: 'stats', l: 'Business statistics', t: 'stats', h: 'One per line: label|value  (only add real numbers)' }, { k: 'mapEmbed', l: 'Google Maps embed URL', h: 'Google Maps → Share → Embed a map → copy the src="…" URL' }, { k: 'shippingInfo', l: 'Shipping info (product page)', t: 'textarea' }, { k: 'returnInfo', l: 'Return policy (product page)', t: 'textarea' }, { k: 'policyShipping', l: 'Shipping policy page', t: 'textarea' }, { k: 'policyPrivacy', l: 'Privacy policy page', t: 'textarea' }, { k: 'policyRefund', l: 'Refund policy page', t: 'textarea' }, { k: 'policyTerms', l: 'Terms & conditions page', t: 'textarea' }];

function Crud({ rk }) {
  const R = RES[rk]; const [rows, setRows] = useState(null); const [edit, setEdit] = useState(null); const [refs, setRefs] = useState({});
  const load = () => api.get(R.url + R.q).then((r) => setRows(R.items ? R.items(r.data) : r.data));
  useEffect(() => { setRows(null); setEdit(null); load(); const need = [...new Set(R.fields.filter((f) => f.ref).map((f) => f.ref))]; need.forEach((n) => api.get(RES[n].url + RES[n].q).then((r) => setRefs((x) => ({ ...x, [n]: RES[n].items ? RES[n].items(r.data) : r.data })))); }, [rk]); // eslint-disable-line
  const save = async (o) => { const body = R.noCreate ? { approved: o.approved } : o; if (o._id) await api.put(`${R.url}/${o._id}`, body); else await api.post(R.url, body); setEdit(null); load(); };
  const del = async (r) => { if (!confirm('Delete this item permanently?')) return; try { await api.delete(`${R.url}/${r._id}`); load(); } catch (e) { alert(errMsg(e)); } };
  return <div><div className="mb-4 flex items-center justify-between"><h1 className="text-2xl text-maroon">{R.label}</h1>{!R.noCreate && <button className="btn btn-primary" onClick={() => setEdit({})}>Add new</button>}</div>
    {!rows ? <Spinner /> : <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b bg-stone-50"><tr>{R.cols.map(([h]) => <th key={h} className="px-3 py-2">{h}</th>)}<th /></tr></thead><tbody>{rows.map((r) => <tr key={r._id} className="border-b last:border-0">{R.cols.map(([h, fn]) => <td key={h} className="max-w-xs truncate px-3 py-2">{fn(r)}</td>)}<td className="whitespace-nowrap px-3 py-2 text-right"><button className="mr-3 text-maroon" onClick={() => setEdit(r)}>{R.noCreate ? 'Moderate' : 'Edit'}</button><button className="text-red-600" onClick={() => del(r)}>Delete</button></td></tr>)}{!rows.length && <tr><td colSpan={9} className="p-6 text-center text-stone-500">Nothing here yet.</td></tr>}</tbody></table></div>}
    {edit && <FormModal title={edit._id ? 'Edit' : 'Add new'} fields={R.fields} initial={edit} refs={refs} onSave={save} onClose={() => setEdit(null)} />}</div>;
}

function Orders() {
  const [rows, setRows] = useState(null); const [open, setOpen] = useState(null); const { notify } = useApp();
  const load = () => api.get('/admin/orders').then((r) => setRows(r.data)); useEffect(() => { load(); }, []);
  const upd = async (o, body) => { try { await api.put('/admin/orders/' + o._id, body); notify('Order updated'); load(); } catch (e) { notify(errMsg(e), 'err'); } };
  if (!rows) return <Spinner />;
  return <div><h1 className="mb-4 text-2xl text-maroon">Orders</h1><div className="space-y-3">{!rows.length && <p className="text-stone-500">No orders yet.</p>}{rows.map((o) => <div key={o._id} className="card p-4 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-3"><button onClick={() => setOpen(open === o._id ? null : o._id)} className="text-left"><b className="font-mono">#{o._id.slice(-8).toUpperCase()}</b><br /><span className="text-xs text-stone-500">{new Date(o.createdAt).toLocaleString('en-IN')} · {o.address?.name}</span></button><b>{inr(o.total)}</b>
      <select className="input !w-auto" value={o.status} onChange={(e) => upd(o, { status: e.target.value })}>{['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'].map((s) => <option key={s}>{s}</option>)}</select>
      <select className="input !w-auto" value={o.payment.status} onChange={(e) => upd(o, { paymentStatus: e.target.value })}>{['pending', 'paid', 'failed', 'refunded'].map((s) => <option key={s}>{s}</option>)}</select></div>
    {open === o._id && <div className="mt-3 grid gap-4 border-t pt-3 md:grid-cols-2"><div><p className="font-semibold">Items</p>{o.items.map((i, k) => <p key={k}>{i.name}{i.variantLabel && ` (${i.variantLabel})`} × {i.qty} — {inr(i.price * i.qty)}</p>)}<p className="mt-2">Subtotal {inr(o.subtotal)} · Discount {inr(o.discount)} · Shipping {inr(o.shipping)}</p><p>Payment: {o.payment.method} {o.payment.paymentId && `(${o.payment.paymentId})`}</p></div>
      <div><p className="font-semibold">Customer</p><p>{o.address.name} · {o.address.phone} · {o.email}</p><p>{o.address.line1}, {o.address.city}, {o.address.state} {o.address.pincode}</p><label className="mt-3 block">Tracking / courier ID<input className="input mt-1" defaultValue={o.tracking} onBlur={(e) => e.target.value !== (o.tracking || '') && upd(o, { tracking: e.target.value })} /></label></div></div>}</div>)}</div></div>;
}

function Customers() {
  const [rows, setRows] = useState(null); const load = () => api.get('/admin/buyers').then((r) => setRows(r.data)); useEffect(() => { load(); }, []);
  if (!rows) return <Spinner />;
  return <div><h1 className="mb-4 text-2xl text-maroon">Customers</h1><div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b bg-stone-50"><tr>{['Name', 'Email', 'Phone', 'Orders', 'Spent', 'Last order', ''].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead><tbody>{rows.map((u) => <tr key={u._id} className="border-b last:border-0"><td className="px-3 py-2">{u.name}</td><td className="px-3 py-2">{u.email}</td><td className="px-3 py-2">{u.phone}</td><td className="px-3 py-2">{u.orders}</td><td className="px-3 py-2">{inr(u.spent)}</td><td className="px-3 py-2">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td><td /></tr>)}{!rows.length && <tr><td colSpan={7} className="p-6 text-center text-stone-500">No customers yet.</td></tr>}</tbody></table></div></div>;
}

function Dash() {
  const [s, setS] = useState(null); useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)); }, []); if (!s) return <Spinner />;
  const cards = [['Products', s.products], ['Categories', s.categories], ['Brands', s.brands], ['Orders', s.orders], ['Customers', s.customers], ['Total sales', inr(s.sales)], ['Pending orders', s.pending], ['Low stock', s.lowStock.length]];
  return <div><h1 className="mb-4 text-2xl text-maroon">Dashboard</h1><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{cards.map(([l, v]) => <div key={l} className="card p-4"><p className="text-xs text-stone-500">{l}</p><p className="mt-1 font-display text-2xl text-maroon">{v}</p></div>)}</div>
    <h2 className="mb-2 mt-8 text-lg text-maroon">Low-stock products (5 or fewer)</h2>{s.lowStock.length ? <div className="card divide-y">{s.lowStock.map((p) => <div key={p._id} className="flex justify-between p-3 text-sm"><span>{p.name}</span><b className={p.stock === 0 ? 'text-red-600' : 'text-amber-600'}>{p.stock} left</b></div>)}</div> : <p className="text-sm text-stone-500">Everything is well stocked.</p>}</div>;
}

function SettingsPage() {
  const { notify } = useApp(); const [s, setS] = useState(null); const [k, setK] = useState(0); useEffect(() => { api.get('/settings').then((r) => setS(r.data)); }, [k]);
  if (!s) return <Spinner />;
  return <div><h1 className="mb-4 text-2xl text-maroon">Website settings</h1><SettingsForm key={k} s={s} onSave={async (o) => { await api.put('/settings', o); notify('Settings saved — live on the site'); setK(k + 1); }} /></div>;
}
function SettingsForm({ s, onSave }) {
  const [v, setV] = useState(() => { let o = { ...s }; SETTINGS.forEach((f) => { o = setP(o, f.k, toForm(f, getP(s, f.k))); }); return o; }); const [busy, setBusy] = useState(false);
  return <form className="card max-w-2xl space-y-4 p-5" onSubmit={async (e) => { e.preventDefault(); setBusy(true); let o = { ...s }; SETTINGS.forEach((f) => { o = setP(o, f.k, fromForm(f, getP(v, f.k))); }); try { await onSave(o); } catch (x) { alert(errMsg(x)); } setBusy(false); }}>
    {SETTINGS.map((f) => <label key={f.k} className={`block text-sm ${f.t === 'check' ? 'flex items-center gap-2' : ''}`}><span className="mb-1 block font-medium">{f.l}</span>{f.h && <span className="mb-1 block text-xs text-stone-500">{f.h}</span>}<Field f={f} v={getP(v, f.k)} set={(x) => setV(setP(v, f.k, x))} refs={{}} /></label>)}
    <p className="text-xs text-stone-500">Online payments are enabled by adding RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET on the server.</p><button disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save settings'}</button></form>;
}


const COLS = ['name', 'brand', 'parentCategory', 'category', 'mrp', 'price', 'stock', 'sku', 'description', 'images', 'tags', 'featured'];
const TEMPLATE = COLS.join(',') + '\n' + '"EXAMPLE – Pressure Cooker 5L",Prestige,Cookware,Pressure Cookers,2400,1799,20,PC-5L,"Short description","https://your-image-1.jpg|https://your-image-2.jpg","bestseller|trending",yes\n';
function parseCSV(t) { const rows = []; let r = [], c = '', q = false; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.some((x) => x.trim())) rows.push(r); r = []; } else c += ch; } r.push(c); if (r.some((x) => x.trim())) rows.push(r); const [h = [], ...b] = rows; return b.map((x) => Object.fromEntries(h.map((k, i) => [k.trim(), (x[i] || '').trim()]))); }
function Import() {
  const [rows, setRows] = useState([]); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false); const [urls, setUrls] = useState([]); const { notify } = useApp();
  const readFile = (e) => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { setRows(parseCSV(String(rd.result).replace(/^\uFEFF/, ''))); setRes(null); }; rd.readAsText(f); };
  const run = async () => { setBusy(true); try { setRes((await api.post('/admin/import', { rows })).data); setRows([]); } catch (e) { notify(errMsg(e), 'err'); } setBusy(false); };
  const upImgs = async (e) => { try { setUrls(await upload(e.target.files)); } catch (x) { notify(errMsg(x), 'err'); } };
  const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([TEMPLATE], { type: 'text/csv' })); a.download = 'products-template.csv'; a.click(); };
  return <div className="max-w-3xl space-y-6"><h1 className="text-2xl text-maroon">Bulk import products</h1>
    <section className="card space-y-3 p-5"><h2 className="font-semibold">Step 1 · Upload your product photos</h2><p className="text-sm text-stone-500">Select many images at once. Copy the links that appear into the <b>images</b> column of your CSV (separate several with <b>|</b>).</p><input type="file" accept="image/*" multiple onChange={upImgs} />{urls.length > 0 && <textarea readOnly className="input font-mono text-xs" rows={Math.min(urls.length + 1, 8)} value={urls.join('\n')} onFocus={(e) => e.target.select()} />}</section>
    <section className="card space-y-3 p-5"><h2 className="font-semibold">Step 2 · Fill the CSV</h2><p className="text-sm text-stone-500">Columns: {COLS.join(', ')}. Brands and categories are created automatically. Use <b>parentCategory</b> + <b>category</b> for sub-categories. A row with an existing SKU updates that product.</p><button className="btn btn-outline" onClick={dl}>Download CSV template</button></section>
    <section className="card space-y-3 p-5"><h2 className="font-semibold">Step 3 · Upload the CSV</h2><input type="file" accept=".csv,text/csv" onChange={readFile} />{rows.length > 0 && <><p className="text-sm">{rows.length} rows ready. First: <b>{rows[0].name}</b></p><button disabled={busy} className="btn btn-primary" onClick={run}>{busy ? 'Importing…' : `Import ${rows.length} products`}</button></>}
      {res && <div className="text-sm"><p className="font-semibold text-green-700">Created {res.created} · Updated {res.updated}</p>{res.errors.map((x) => <p key={x} className="text-red-600">{x}</p>)}</div>}</section></div>;
}

function AdminBar() {
  const { settings, logout } = useApp();
  useEffect(() => { let m = document.querySelector('meta[name=robots]'); const created = !m; if (!m) { m = document.createElement('meta'); m.name = 'robots'; document.head.appendChild(m); } const old = m.content; m.content = 'noindex,nofollow'; document.title = 'Admin'; return () => { if (created) m.remove(); else m.content = old; }; }, []);
  return <header className="bg-maroon-dark text-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3"><span className="font-bold">{settings.storeName || 'Store'} <span className="font-normal text-gold">· Admin</span></span><div className="flex items-center gap-4 text-sm"><Link to="/" target="_blank" rel="noreferrer" className="hover:underline">View store ↗</Link><button onClick={logout} className="rounded-lg border border-white/50 px-3 py-1 font-semibold hover:bg-white hover:text-maroon">Log out</button></div></div></header>;
}

function AccountPage() {
  const { notify, user } = useApp(); const [f, setF] = useState({ current: '', next: '', again: '' }); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (f.next.length < 10 || !/[a-z]/i.test(f.next) || !/\d/.test(f.next)) return notify('New password: at least 10 characters with letters and numbers', 'err');
    if (f.next !== f.again) return notify('The new passwords do not match', 'err');
    setBusy(true);
    try { await api.post('/admin/password', { current: f.current, next: f.next }); sessionStorage.removeItem('weakPw'); notify('Password changed'); setTimeout(() => window.location.reload(), 900); } catch (x) { notify(errMsg(x), 'err'); }
    setBusy(false);
  };
  const Fld = ({ k, label }) => <label className="block text-sm"><span className="mb-1 block font-medium">{label}</span><input type="password" autoComplete={k === 'current' ? 'current-password' : 'new-password'} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>;
  return <div className="max-w-md"><h1 className="mb-1 text-2xl text-maroon">Account and security</h1><p className="mb-4 text-sm text-stone-500">Signed in as {user && user.email}. The session ends after 8 hours or when you close this tab. After 5 wrong passwords the sign-in is locked for 15 minutes.</p>
    <form onSubmit={submit} className="card space-y-3 p-5">{Fld({k:"current",label:"Current password"})}{Fld({k:"next",label:"New password (10+ characters, letters and numbers)"})}{Fld({k:"again",label:"Repeat the new password"})}<button disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Change password'}</button></form></div>;
}

const NAV = [['', 'Dashboard', LayoutDashboard], ['products', 'Products', Package], ['categories', 'Categories', Tags], ['brands', 'Brands', Award], ['banners', 'Banners', Image], ['videos', 'Videos', Video], ['collections', 'Collections', Layers], /* combo builder removed */ ['orders', 'Orders', ShoppingBag], ['customers', 'Customers', Users], ['coupons', 'Coupons', Ticket], ['reviews', 'Reviews', Star], ['import', 'Bulk import', Upload], ['settings', 'Settings', Cog], ['account', 'Account & security', KeyRound]];
export default function Admin() {
  const { user, ready, logout } = useApp(); if (!ready) return <Spinner />; if (!user || user.role !== 'admin') return <Navigate to="/admin/login" replace />;
  const weak = sessionStorage.getItem('weakPw') === '1';
  return <div className="min-h-screen bg-stone-50"><AdminBar />{weak && <div role="alert" className="bg-red-600 px-4 py-2 text-center text-sm font-semibold text-white">Your admin password is weak or still the default. <Link to="/admin/account" className="underline">Change it now</Link></div>}<div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[210px_1fr]"><aside className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">{NAV.map(([p, l, I]) => <NavLink key={p} end={p === ''} to={`/admin/${p}`} className={({ isActive }) => `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-maroon text-white' : 'hover:bg-maroon-soft'}`}><I size={16} />{l}</NavLink>)}<Link to="/" className="px-3 py-2 text-sm text-stone-500">← View store</Link><button onClick={logout} className="px-3 py-2 text-left text-sm text-red-600">Log out</button></aside>
    <section className="min-w-0"><Routes><Route index element={<Dash />} />{Object.keys(RES).map((k) => <Route key={k} path={k} element={<Crud rk={k} />} />)}<Route path="orders" element={<Orders />} /><Route path="customers" element={<Customers />} /><Route path="import" element={<Import />} /><Route path="settings" element={<SettingsPage />} /><Route path="account" element={<AccountPage />} /></Routes></section></div></div>;
}
