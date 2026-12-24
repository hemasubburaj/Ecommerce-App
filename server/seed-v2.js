// Rebuilds the DEMO catalogue: Furniture, Electronics, Combos (fixed sets).
// Removes only demo data (SKU DEMO-/SKU-, demo builder combos, empty old sub-categories). Your own products are not touched.
// Prices and photos are placeholders: replace them in Admin.
require('dotenv').config();
const mongoose = require('mongoose'), fs = require('fs'), path = require('path');
const M = require('./models');
const dir = path.join(__dirname, 'uploads', 'seed'); fs.mkdirSync(dir, { recursive: true });
const art = (file, label, hue, sub = '') => {
  const safe = String(label).replace(/&/g, 'and');
  fs.writeFileSync(path.join(dir, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},38%,92%)"/><stop offset="1" stop-color="hsl(${hue},45%,78%)"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="360" r="190" fill="hsl(${hue},40%,30%)" opacity=".9"/><circle cx="400" cy="360" r="120" fill="hsl(${hue},45%,88%)"/><text x="400" y="610" font-family="Georgia,serif" font-size="38" text-anchor="middle" fill="hsl(${hue},40%,22%)">${safe}</text><text x="400" y="665" font-family="Arial" font-size="28" text-anchor="middle" fill="hsl(${hue},30%,32%)">${sub}</text></svg>`);
  return '/uploads/seed/' + file + '.svg';
};
const banner = (file, hue) => { fs.writeFileSync(path.join(dir, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a0f1b"/><stop offset="1" stop-color="hsl(${hue},45%,28%)"/></linearGradient></defs><rect width="1600" height="600" fill="url(#g)"/><circle cx="1280" cy="300" r="240" fill="#c9a24b" opacity=".18"/><circle cx="1280" cy="300" r="150" fill="#c9a24b" opacity=".25"/></svg>`); return '/uploads/seed/' + file + '.svg'; };

const OLD_SUBS = ['Beds', 'Tables', 'Chairs', 'Storage', 'Televisions', 'Audio', 'Mobiles & Accessories', 'Home Appliances', 'Lighting'];
const OLD_BUILDER_COMBOS = ['Home Office Combo', 'Entertainment Combo', 'Bedroom Combo', 'Lunch Bag Combo', 'Kitchen Starter Combo', 'Dining Gift Set'];
const SUBS = {
  Furniture: ['Wardrobes', 'Steel Wardrobes', 'Wooden Cots', 'Cot Mattresses', 'Sofas', 'Office Tables', 'Pooja Units', 'Dressing Tables'],
  Electronics: ['LED TVs', 'Home Theatres', 'Refrigerators', 'Washing Machines', 'Mixies', 'Grinders', 'Small Appliances'],
  Combos: ['Paathiram Combos', 'Furniture Combos', 'Appliance Combos'],
};
// [parent, sub, name, brand, mrp, price, tags]
const CATALOG = [
  ['Furniture', 'Wardrobes', '3 Door Wardrobe with Mirror', 'Urban Oak', 22000, 17999, []],
  ['Furniture', 'Wardrobes', '2 Door Wardrobe', 'Urban Oak', 15000, 11999, ['bestseller']],
  ['Furniture', 'Wardrobes', 'Single Door Wardrobe', 'Urban Oak', 9000, 6999, []],
  ['Furniture', 'Steel Wardrobes', 'Steel Almirah 2 Door', 'Urban Oak', 14000, 10999, ['bestseller']],
  ['Furniture', 'Steel Wardrobes', 'Steel Wardrobe 3 Door', 'Urban Oak', 19000, 14999, []],
  ['Furniture', 'Wooden Cots', 'Mahogany Wooden Cot 5 Feet', 'Urban Oak', 18000, 13999, ['bestseller']],
  ['Furniture', 'Wooden Cots', 'Teak Wooden Cot 6 Feet', 'Urban Oak', 32000, 25999, ['trending']],
  ['Furniture', 'Wooden Cots', 'Wooden Cot with Storage', 'Urban Oak', 24000, 18999, []],
  ['Furniture', 'Cot Mattresses', '5 Inch Foam Mattress (Single)', 'Urban Oak', 6500, 4999, []],
  ['Furniture', 'Cot Mattresses', '6 Inch Foam Mattress (Queen)', 'Urban Oak', 9500, 7499, ['bestseller']],
  ['Furniture', 'Cot Mattresses', 'Coir Mattress (Double)', 'Urban Oak', 8500, 6499, []],
  ['Furniture', 'Sofas', '3 Seater Sofa', 'Urban Oak', 22000, 15999, ['bestseller']],
  ['Furniture', 'Sofas', 'L-Shape Sofa', 'Urban Oak', 42000, 32999, ['trending']],
  ['Furniture', 'Sofas', 'Sofa Set 3+1+1', 'Urban Oak', 52000, 41999, []],
  ['Furniture', 'Office Tables', 'Office Table with Drawers', 'Urban Oak', 12000, 8999, ['bestseller']],
  ['Furniture', 'Office Tables', 'Executive Office Table', 'Urban Oak', 24000, 18999, []],
  ['Furniture', 'Office Tables', 'Computer Table', 'Urban Oak', 7500, 5499, []],
  ['Furniture', 'Pooja Units', '6 Feet Pooja Rack', 'Urban Oak', 18000, 13999, ['bestseller']],
  ['Furniture', 'Pooja Units', 'Wall Mount Pooja Unit', 'Urban Oak', 9000, 6999, []],
  ['Furniture', 'Pooja Units', 'Wooden Pooja Mandir with Doors', 'Urban Oak', 22000, 16999, []],
  ['Furniture', 'Dressing Tables', 'Dressing Table with Arch', 'Urban Oak', 9500, 6999, ['bestseller']],
  ['Furniture', 'Dressing Tables', 'Dressing Table with Stool', 'Urban Oak', 11000, 8499, []],
  ['Furniture', 'Dressing Tables', 'Compact Dressing Table', 'Urban Oak', 6000, 4499, []],
  ['Electronics', 'LED TVs', '32 inch LED TV', 'Zenith', 14000, 10999, []],
  ['Electronics', 'LED TVs', '43 inch Smart LED TV', 'Zenith', 32000, 23999, ['bestseller', 'trending']],
  ['Electronics', 'LED TVs', '55 inch 4K Smart TV', 'Zenith', 55000, 41999, []],
  ['Electronics', 'Home Theatres', '5.1 Home Theatre', 'Zenith', 14000, 10499, ['bestseller']],
  ['Electronics', 'Home Theatres', 'Soundbar Home Theatre', 'Zenith', 9000, 6499, []],
  ['Electronics', 'Home Theatres', '2.1 Multimedia Speaker System', 'Zenith', 5000, 3499, []],
  ['Electronics', 'Refrigerators', 'Double Door Refrigerator 260L', 'Nova', 32000, 25999, ['bestseller']],
  ['Electronics', 'Refrigerators', 'Single Door Refrigerator 190L', 'Nova', 18000, 14499, []],
  ['Electronics', 'Refrigerators', 'Frost Free Refrigerator 340L', 'Nova', 42000, 34999, ['trending']],
  ['Electronics', 'Washing Machines', 'Top Load Washing Machine 7kg', 'Nova', 22000, 16999, ['bestseller']],
  ['Electronics', 'Washing Machines', 'Front Load Washing Machine 8kg', 'Nova', 42000, 33999, []],
  ['Electronics', 'Washing Machines', 'Semi Automatic Washing Machine 8kg', 'Nova', 14000, 10499, []],
  ['Electronics', 'Mixies', 'Mixer Grinder 750W 3 Jar', 'Nova', 4500, 3299, ['bestseller']],
  ['Electronics', 'Mixies', 'Juicer Mixer Grinder 1000W', 'Nova', 6500, 4999, []],
  ['Electronics', 'Mixies', 'Mixie 550W 2 Jar', 'Nova', 3200, 2399, []],
  ['Electronics', 'Grinders', 'Table Top Wet Grinder 2L', 'Nova', 6500, 4999, ['bestseller']],
  ['Electronics', 'Grinders', 'Tilting Wet Grinder 3L', 'Nova', 9500, 7499, []],
  ['Electronics', 'Grinders', 'Commercial Wet Grinder 5L', 'Nova', 18000, 14999, []],
  ['Electronics', 'Small Appliances', 'Electric Kettle 1.5L', 'Nova', 1600, 1199, []],
  ['Electronics', 'Small Appliances', 'Induction Cooktop 2000W', 'Nova', 3200, 2399, ['bestseller']],
  ['Electronics', 'Small Appliances', 'Sandwich Maker', 'Nova', 1700, 1299, []],
  ['Electronics', 'Small Appliances', 'Rice Cooker 1.8L', 'Nova', 3000, 2299, []],
  ['Electronics', 'Small Appliances', 'Ceiling Fan 1200mm', 'Nova', 3800, 2899, []],
];
// Fixed combo sets. kind 'items' = utensils drawn as placeholder art (name, qty, unit price); kind 'products' = items are existing demo products (name, qty)
const SETS = [
  ['Traditional Paathiram Combo', 'Paathiram Combos', 'items', 12, 'A complete set of everyday paathiram: cooking, serving, dining and storage in one fixed-price combo.', [
    ['Cooking', [['Pressure Cooker 5L', 1, 2400], ['Deep Kadai', 2, 1100], ['Dosa Tawa', 1, 900], ['Idli Cooker', 1, 1500], ['Ladle Set', 1, 450], ['Steel Spatula', 2, 180]]],
    ['Serving', [['Serving Bowl Set', 1, 1200], ['Serving Spoon Set', 2, 500], ['Serving Tray', 1, 650]]],
    ['Dining', [['Steel Plate', 6, 250], ['Steel Tumbler', 6, 120], ['Steel Bowl', 6, 100], ['Water Jug', 1, 600]]],
    ['Storage', [['Airtight Container Set', 1, 1300], ['Masala Box', 1, 900], ['Oil Can', 1, 700]]],
    ['Pooja', [['Kuthu Vilakku', 2, 1500], ['Pooja Plate', 1, 700], ['Kamatchi Vilakku', 1, 999]]],
  ]],
  ['Starter Paathiram Combo', 'Paathiram Combos', 'items', 30, 'The essential utensils for a new kitchen at one combo price.', [
    ['Cooking', [['Pressure Cooker 3L', 1, 1900], ['Kadai', 1, 1100], ['Dosa Tawa', 1, 900], ['Ladle Set', 1, 450]]],
    ['Dining', [['Steel Plate', 4, 250], ['Steel Tumbler', 4, 120], ['Steel Bowl', 4, 100]]],
    ['Storage', [['Airtight Container Set', 1, 1300]]],
  ]],
  ['Bedroom Furniture Combo', 'Furniture Combos', 'products', 210, 'A cot, mattress, wardrobe and dressing table for a full bedroom.', [
    ['Bedroom', [['Teak Wooden Cot 6 Feet', 1], ['6 Inch Foam Mattress (Queen)', 1], ['3 Door Wardrobe with Mirror', 1], ['Dressing Table with Arch', 1]]],
  ]],
  ['New Home Furniture Combo', 'Furniture Combos', 'products', 250, 'Furniture for a new home: living room, bedroom, pooja and work area.', [
    ['Living Room', [['3 Seater Sofa', 1]]],
    ['Bedroom', [['Mahogany Wooden Cot 5 Feet', 1], ['5 Inch Foam Mattress (Single)', 1], ['2 Door Wardrobe', 1], ['Dressing Table with Stool', 1]]],
    ['Pooja', [['6 Feet Pooja Rack', 1]]],
    ['Work Area', [['Office Table with Drawers', 1]]],
  ]],
  ['Kitchen Appliance Combo', 'Appliance Combos', 'products', 30, 'Mixie, grinder and small appliances for the kitchen.', [
    ['Kitchen', [['Mixer Grinder 750W 3 Jar', 1], ['Table Top Wet Grinder 2L', 1], ['Induction Cooktop 2000W', 1], ['Electric Kettle 1.5L', 1], ['Sandwich Maker', 1], ['Rice Cooker 1.8L', 1]]],
  ]],
  ['Home Entertainment Combo', 'Appliance Combos', 'products', 260, 'An LED TV with a home theatre system.', [
    ['Entertainment', [['43 inch Smart LED TV', 1], ['5.1 Home Theatre', 1]]],
  ]],
  ['Complete Home Appliance Combo', 'Appliance Combos', 'products', 190, 'Fridge, washing machine, TV and kitchen appliances together.', [
    ['Home', [['Double Door Refrigerator 260L', 1], ['Top Load Washing Machine 7kg', 1], ['43 inch Smart LED TV', 1]]],
    ['Kitchen', [['Mixer Grinder 750W 3 Jar', 1], ['Table Top Wet Grinder 2L', 1], ['Induction Cooktop 2000W', 1]]],
  ]],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  // 1. remove demo data
  const pr = await M.Product.deleteMany({ sku: /^(DEMO|SKU)-/ });
  const cb = await M.Combo.deleteMany({ title: { $in: OLD_BUILDER_COMBOS } });
  const furn0 = await M.Category.findOne({ name: 'Furniture', parent: null }), elec0 = await M.Category.findOne({ name: 'Electronics', parent: null });
  let removedCats = 0;
  for (const c of await M.Category.find({ name: { $in: OLD_SUBS }, parent: { $in: [furn0 && furn0._id, elec0 && elec0._id].filter(Boolean) } })) {
    if (!(await M.Product.countDocuments({ category: c._id }))) { await M.Category.deleteOne({ _id: c._id }); removedCats++; }
  }
  // 2. categories
  const cats = {};
  const cat = async (name, parent, order) => {
    const k = name + '|' + (parent ? parent._id : ''); if (cats[k]) return cats[k];
    let c = await M.Category.findOne({ name, parent: parent ? parent._id : null });
    if (!c) c = await M.Category.create({ name, parent: parent ? parent._id : null, image: art('cat-' + M.slugify(name), name, ((order || 0) * 47 + 20) % 360), description: parent ? undefined : 'Shop ' + name.toLowerCase() });
    if (order !== undefined) { c.order = order; await c.save(); }
    return (cats[k] = c);
  };
  let combosParent = (await M.Category.findOne({ name: 'Combos & Gift Sets', parent: null })) || (await M.Category.findOne({ name: 'Combos', parent: null }));
  if (combosParent) {
    combosParent.name = 'Combos'; combosParent.description = 'Complete sets at one combo price';
    const taken = await M.Category.findOne({ slug: 'combos' }); if (!taken || String(taken._id) === String(combosParent._id)) combosParent.slug = 'combos';
    await combosParent.save(); cats['Combos|'] = combosParent;
  }
  const parents = {}; let po = 0;
  for (const name of Object.keys(SUBS)) { parents[name] = await cat(name, null, po++); }
  for (const [name, subs] of Object.entries(SUBS)) for (const [i, s] of subs.entries()) await cat(s, parents[name], i);

  // 3. products
  const brands = {};
  const brand = async (name) => brands[name] || (brands[name] = (await M.Brand.findOne({ name })) || (await M.Brand.create({ name })));
  let added = 0;
  for (const [i, [pc, sc, name, br, mrp, price, tags]] of CATALOG.entries()) {
    const slug = M.slugify(name); if (await M.Product.findOne({ slug })) continue;
    const c = await cat(sc, parents[pc]), hue = (i * 31 + 10) % 360;
    await M.Product.create({ name, category: c._id, brand: (await brand(br))._id, mrp, price, tags, featured: i % 5 === 0, stock: 6 + (i % 14), sku: 'DEMO-' + (4000 + i), description: `${name}. Demo product: replace the details, price and photos in Admin > Products.`, images: [art(slug + '-1', name, hue, br), art(slug + '-2', name, hue + 20, br)] });
    added++;
  }
  // 4. fixed combo sets
  let sets = 0;
  for (const [n, [title, sub, kind, hue, desc, groups]] of SETS.entries()) {
    const slug = M.slugify(title); if (await M.Product.findOne({ slug })) continue;
    const setContents = [], images = [], notFound = []; let mrp = 0, sell = 0;
    for (const [group, items] of groups) {
      const out = [];
      for (const [name, qty, unit] of items) {
        if (kind === 'items') {
          const image = art('p-' + M.slugify(name), name, (M.slugify(name).length * 23) % 360, 'Paathiram'); mrp += unit * qty; sell += unit * qty;
          out.push({ name, qty, ref: image, image }); if (!images.includes(image)) images.push(image);
        } else {
          const p = await M.Product.findOne({ name }); if (!p) { notFound.push(name); continue; }
          mrp += p.mrp * qty; sell += p.price * qty; out.push({ name, qty, ref: p.sku, image: p.images[0], slug: p.slug }); if (p.images[0] && !images.includes(p.images[0])) images.push(p.images[0]);
        }
      }
      if (out.length) setContents.push({ group, items: out });
    }
    if (!setContents.length) continue;
    const price = Math.round((sell * (kind === 'items' ? 0.88 : 0.95)) / 100) * 100;
    await M.Product.create({ name: title, category: (await cat(sub, parents.Combos))._id, brand: (await brand('Nova'))._id, mrp: Math.max(mrp, price), price, stock: 5, sku: 'DEMO-SET-' + (n + 1), tags: ['combo'], featured: n < 4, images: [art('set-' + slug, title, hue, 'Combo'), ...images.slice(0, 40)], description: desc + ' Demo product: replace the details, price and photos in Admin > Products.', highlights: ['Everything in one fixed-price combo', 'Every item is shown below with its photo and quantity', 'Delivered together'], idealFor: ['New home', 'Gifting', 'Housewarming'], setContents });
    sets++; if (notFound.length) console.log('Set', title, 'skipped items:', notFound.join(', '));
  }
  // 5. banners and settings text from the demo seed
  const bans = await M.Banner.find({ image: /^\/uploads\/seed\/b\d/ }).sort({ order: 1 });
  const bt = [['Furniture and appliances, up to 35% off', 'Wardrobes, cots, sofas, TVs, fridges and more', '/shop', 350], ['Combo sets at one price', 'Paathiram, furniture and appliance combos', '/category/combos', 20]];
  for (const [i, b] of bans.slice(0, 2).entries()) { b.title = bt[i][0]; b.subtitle = bt[i][1]; b.link = bt[i][2]; b.image = banner('b' + (i + 1), bt[i][3]); await b.save(); }
  const st = await M.Setting.findOne({ key: 'main' });
  if (st) {
    if (['Furniture, electronics and combo offers', 'Quality home & kitchen essentials'].includes(st.tagline)) st.tagline = 'Furniture, appliances and combo sets';
    if ((st.popularSearches || []).some((x) => ['Pressure cooker', 'Sofa'].includes(x))) st.popularSearches = ['Wardrobe', 'Wooden cot', 'LED TV'];
    await st.save();
  }
  console.log(`Removed: ${pr.deletedCount} demo products, ${cb.deletedCount} builder combos, ${removedCats} old sub-categories.`);
  console.log(`Added: ${added} demo products and ${sets} fixed combo sets.`); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
