import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, Search } from 'lucide-react';
import { img } from '../api';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];

const Item = ({ i }) => {
  const body = (
    <>
      <div className="relative aspect-square overflow-hidden rounded-xl bg-stone-100">
        {i.image ? <img src={img(i.image)} alt={i.name} loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center px-2 text-center text-xs text-stone-400">{i.name}</span>}
        {i.qty > 1 && <span className="absolute right-1.5 top-1.5 rounded-full bg-maroon px-2 py-0.5 text-xs font-semibold text-white">× {i.qty}</span>}
      </div>
      <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-stone-700">{i.name}</p>
    </>
  );
  return i.slug ? <Link to={`/product/${i.slug}`} className="block transition hover:opacity-80">{body}</Link> : <div>{body}</div>;
};

export default function SetContents({ p }) {
  const groups = p.setContents || []; const [q, setQ] = useState(''); const [view, setView] = useState('grid');
  if (!groups.length) return null;
  const total = groups.reduce((a, g) => a + g.items.reduce((b, i) => b + (Number(i.qty) || 1), 0), 0);
  const kinds = groups.reduce((a, g) => a + g.items.length, 0); const n = q.trim().toLowerCase(); let shown = 0, serial = 0;
  const Tab = ({ id, icon: I, label }) => <button type="button" onClick={() => setView(id)} aria-pressed={view === id} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wide ${view === id ? 'bg-maroon text-white' : 'text-maroon hover:bg-maroon-soft'}`}><I size={14} />{label}</button>;
  return (
    <section className="mt-10 rounded-2xl border border-[#eadfc9] bg-gold-soft/40 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl text-maroon">What's in this set</h2><p className="text-sm text-stone-600"><b>{total}</b> pieces · {kinds} different items · {groups.length} groups</p></div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="flex rounded-lg border border-[#eadfc9] bg-white p-0.5"><Tab id="grid" icon={LayoutGrid} label="Pictures" /><Tab id="list" icon={List} label="List" /></div>
          <label className="relative min-w-[180px] flex-1 sm:w-60 sm:flex-none"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" /><input className="input !pl-9" placeholder="Search items in this set" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search items in this set" /></label>
        </div>
      </div>
      <div className="mt-5 space-y-7">
        {groups.map((g, gi) => {
          const all = g.items.map((i) => ({ ...i, no: ++serial })); const items = all.filter((i) => !n || i.name.toLowerCase().includes(n)); shown += items.length; if (!items.length) return null;
          const pcs = items.reduce((a, i) => a + (Number(i.qty) || 1), 0);
          return (
            <div key={gi}>
              {g.group && <h3 className="mb-3 text-lg text-maroon">{ROMAN[gi] ? ROMAN[gi] + '. ' : ''}{g.group} <span className="text-sm font-normal text-stone-500">({pcs} pcs)</span></h3>}
              {view === 'grid'
                ? <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">{items.map((i) => <Item key={i.no} i={i} />)}</div>
                : <div className="overflow-hidden rounded-xl border border-[#eadfc9] bg-white"><table className="w-full text-left text-sm"><thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500"><tr><th className="w-14 px-3 py-2">S No</th><th className="px-3 py-2">Product</th><th className="w-16 px-3 py-2 text-right">Qty</th></tr></thead>
                  <tbody>{items.map((i) => <tr key={i.no} className="border-t border-[#f1e8d6]"><td className="px-3 py-2 text-stone-500">{i.no}</td><td className="px-3 py-2"><span className="flex items-center gap-3">{i.image && <img src={img(i.image)} alt="" loading="lazy" className="h-9 w-9 shrink-0 rounded-md object-cover" />}{i.slug ? <Link to={`/product/${i.slug}`} className="hover:text-maroon hover:underline">{i.name}</Link> : i.name}</span></td><td className="px-3 py-2 text-right font-semibold">{i.qty}</td></tr>)}</tbody></table></div>}
            </div>);
        })}
        {n && !shown && <p className="text-sm text-stone-500">No item matches “{q}”.</p>}
      </div>
    </section>
  );
}
