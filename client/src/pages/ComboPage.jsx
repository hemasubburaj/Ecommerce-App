import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { img, inr } from '../api';
import { useApp } from '../ctx';
import { Empty, Section, Spinner, useMeta } from '../components';

const usable = (s) => (s.options || []).filter((p) => p && p.active !== false && !p.variants?.length);
const startId = (s) => { const o = usable(s); const d = o.find((p) => p._id === s.defaultProduct && p.stock > 0) || o.find((p) => p.stock > 0) || o[0]; return d ? d._id : ''; };
const calc = (c, picks) => {
  const sum = picks.reduce((a, p) => a + p.price, 0), mrp = picks.reduce((a, p) => a + Math.max(p.mrp, p.price), 0);
  const off = c.discountType === 'percent' ? Math.round(sum * c.discountValue) / 100 : c.discountValue; const comboOff = c.discountValue > 0 ? Math.min(off, sum) : 0;
  return { sum, mrp, comboOff, total: Math.max(0, Math.round((sum - comboOff) * 100) / 100) };
};
const label = (c) => (c.discountType === 'percent' ? `${c.discountValue}% off` : `${inr(c.discountValue)} off`);

export default function ComboPage() {
  const { id } = useParams(); const nav = useNavigate(); const { addCombo } = useApp();
  const [c, setC] = useState(null); const [err, setErr] = useState(false); const [base, setBase] = useState([]); const [sel, setSel] = useState([]);
  useEffect(() => { setC(null); api.get('/combos/' + id).then((r) => { const b = r.data.slots.map(startId); setC(r.data); setBase(b); setSel(b); }).catch(() => setErr(true)); }, [id]);
  useMeta(c && c.title, c && c.description, c && c.image);
  if (err) return <Empty title="Combo not found"><Link to="/combos" className="btn btn-primary">See all combos</Link></Empty>;
  if (!c) return <Spinner />;
  const find = (s, pid) => usable(s).find((p) => p._id === pid);
  const picks = c.slots.map((s, k) => find(s, sel[k])).filter(Boolean);
  const ready = picks.length === c.slots.length && picks.every((p) => p.stock > 0); const t = calc(c, picks);
  const changed = sel.some((x, i) => x !== base[i]);
  const add = (go) => { if (!ready) return; addCombo(c, picks); if (go) nav('/cart'); };
  const hero = c.image || picks[0]?.images?.[0];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <nav className="mb-4 text-xs text-stone-500"><Link to="/">Home</Link> / <Link to="/combos">Combos</Link> / <span className="text-stone-800">{c.title}</span></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="md:sticky md:top-36 md:self-start"><div className="overflow-hidden rounded-2xl border bg-stone-50">{hero && <img src={img(hero)} alt={c.title} className="w-full object-cover" />}</div></div>
        <div>
          <h1 className="text-3xl text-maroon">{c.title}</h1>
          <p className="mt-2 text-stone-600">{c.description}</p>
          {c.discountValue > 0 && <p className="mt-3 inline-block rounded-full bg-maroon px-3 py-1 text-xs font-semibold text-white">Combo offer: {label(c)}</p>}
          <h2 className="mt-6 text-lg font-semibold text-maroon">Customize your combo</h2>
          <p className="text-sm text-stone-500">Swap any item below for an alternative. The total updates automatically.</p>
          <div className="mt-3 border-t">
            {c.slots.map((s, k) => {
              const opts = usable(s), cur = find(s, sel[k]), def = find(s, base[k]); const diff = cur && def ? cur.price - def.price : 0;
              return (
                <div key={k} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 border-b py-3 sm:grid-cols-[120px_1fr_90px]">
                  <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">{s.label}</span>
                  <span className="text-right font-semibold text-maroon sm:order-3">{cur ? inr(cur.price) : '–'}</span>
                  <div className="col-span-2 sm:col-span-1 sm:order-2">
                    {opts.length === 0 ? <p className="text-sm text-stone-500">Not available right now</p> :
                      <div className="flex items-center gap-2">
                        {cur && <img src={img(cur.images?.[0])} alt="" className="h-10 w-10 shrink-0 rounded-lg border object-cover" />}
                        <select aria-label={`Choose ${s.label}`} className="input" value={sel[k] || ''} onChange={(e) => setSel(sel.map((x, i) => (i === k ? e.target.value : x)))}>
                          {opts.map((p) => <option key={p._id} value={p._id} disabled={p.stock <= 0}>{p.name} — {inr(p.price)}{p.stock <= 0 ? ' (out of stock)' : ''}</option>)}
                        </select>
                      </div>}
                    {diff !== 0 && <p className={`mt-1 text-xs ${diff < 0 ? 'text-green-700' : 'text-amber-700'}`}>{inr(Math.abs(diff))} {diff < 0 ? 'less' : 'more'} than the standard item</p>}
                  </div>
                </div>);
            })}
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            {t.comboOff > 0 && <><div className="flex justify-between"><dt>Items total</dt><dd>{inr(t.sum)}</dd></div><div className="flex justify-between text-green-700"><dt>Combo discount ({label(c)})</dt><dd>−{inr(t.comboOff)}</dd></div></>}
            <div className="flex items-baseline justify-between"><dt className="text-stone-600">Combo total</dt><dd className="text-3xl font-semibold text-maroon">{inr(t.total)}</dd></div>
            {t.mrp > t.total && <p className="text-right text-xs text-green-700">You save {inr(t.mrp - t.total)} compared with the MRP of {inr(t.mrp)}</p>}
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            <button disabled={!ready} onClick={() => add(false)} className="btn btn-primary flex-1 !py-3">Add customized combo to cart</button>
            <button disabled={!ready} onClick={() => add(true)} className="btn btn-outline flex-1 !py-3">Buy now</button>
          </div>
          {changed && <button onClick={() => setSel(base)} className="mt-3 text-sm font-medium text-maroon underline">Reset to the standard combo</button>}
          {!ready && <p className="mt-2 text-xs text-red-600">Choose an in-stock option for every item to continue.</p>}
        </div>
      </div>
    </div>
  );
}

export function Combos() {
  const [list, setList] = useState(null); useMeta('Combos & gift sets', 'Customize your combo and save');
  useEffect(() => { api.get('/combos').then((r) => setList(r.data)).catch(() => setList([])); }, []);
  if (!list) return <Spinner />;
  return (
    <Section title="Combos & Gift Sets" sub="Open a combo and swap any item for an alternative. The total updates automatically.">
      {!list.length ? <Empty title="No combos yet" text="Check back soon."><Link to="/shop" className="btn btn-primary">Browse products</Link></Empty> :
        <div className="grid gap-4 md:grid-cols-3">{list.map((c) => (
          <Link key={c._id} to={`/combo/${c._id}`} className="card group overflow-hidden transition hover:border-gold hover:shadow-md">
            <div className="aspect-[16/10] overflow-hidden bg-maroon-soft">{c.image && <img src={img(c.image)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}</div>
            <div className="p-4"><h3 className="text-lg text-maroon">{c.title}</h3><p className="line-clamp-2 text-sm text-stone-500">{c.description}</p><p className="mt-2 text-xs text-stone-600">{c.slots.length} items · swap any of them</p>{c.discountValue > 0 && <p className="mt-1 text-sm font-semibold text-maroon">{label(c)}</p>}</div>
          </Link>))}</div>}
    </Section>
  );
}
