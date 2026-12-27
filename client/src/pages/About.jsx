import { Link } from 'react-router-dom';

// edit these if any detail differs for the shop
const SHOP = 'Dheeran Furniture';
const EST = 'Established 1997 · Tirupur';

const VALUES = [
  ['01', 'Trust', 'Nearly three decades of families in Tirupur and beyond furnishing their homes with us, combo after combo.'],
  ['02', 'Quality', 'Solid mahogany frames, real foam mattresses and finished joinery — not particleboard dressed up as wood.'],
  ['03', 'Comfort', 'Every combo is planned as a full home set — bedroom, living room and pooja — so nothing gets left mismatched.']
];

export default function About() {
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-[.2em] text-gold">{EST}</span>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-maroon md:text-5xl">Trust, quality and comfort — for over 25 years.</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600">
            {SHOP} has been building bedroom, living room and pooja furniture for households across Tamil Nadu since 1997. What started as a Tirupur workshop is still run the same way today — combo packages priced fairly, delivered free across the state, and built to furnish a whole home at once.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/combos" className="btn btn-primary">See our combo packages</Link>
            <Link to="/shop" className="btn btn-outline">Shop all products</Link>
          </div>
        </div>
        <div className="rounded-xl bg-maroon p-10 text-center text-white">
          <div className="text-6xl font-bold text-gold">25+</div>
          <div className="mt-2 text-sm uppercase tracking-[.2em]">Years of {SHOP}</div>
        </div>
      </section>

      <section className="bg-cream py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[.2em] text-gold">How we work</span>
            <h2 className="mt-2 text-2xl font-semibold text-maroon md:text-4xl">What stays constant</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {VALUES.map(([n, t, d]) => (
              <div key={n} className="card p-7">
                <div className="text-3xl font-bold text-gold">{n}</div>
                <h3 className="mt-2 text-xl font-semibold text-maroon">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
