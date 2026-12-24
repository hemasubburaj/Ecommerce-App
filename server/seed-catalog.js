// Switches the DEMO catalogue to three categories: Furniture, Electronics, Combos & Gift Sets.
// It removes only demo data (products with SKU starting DEMO- / SKU-, demo combos/collections, empty old categories, unused demo brands).
// Products you added yourself with your own SKUs are NOT touched. Prices and photos below are placeholders: replace them in Admin.
require('dotenv').config();
const mongoose = require('mongoose'), fs = require('fs'), path = require('path');
const M = require('./models');
const dir = path.join(__dirname, 'uploads', 'seed'); fs.mkdirSync(dir, { recursive: true });
const art = (file, label, hue, sub = '') => {
  const safe = String(label).replace(/&/g, 'and');
  fs.writeFileSync(path.join(dir, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},38%,92%)"/><stop offset="1" stop-color="hsl(${hue},45%,78%)"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="360" r="190" fill="hsl(${hue},40%,30%)" opacity=".9"/><circle cx="400" cy="360" r="120" fill="hsl(${hue},45%,88%)"/><text x="400" y="610" font-family="Georgia,serif" font-size="40" text-anchor="middle" fill="hsl(${hue},40%,22%)">${safe}</text><text x="400" y="665" font-family="Arial" font-size="28" text-anchor="middle" fill="hsl(${hue},30%,32%)">${sub}</text></svg>`);
  return '/uploads/seed/' + file + '.svg';
};
const banner = (file, hue) => { fs.writeFileSync(path.join(dir, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a0f1b"/><stop offset="1" stop-color="hsl(${hue},45%,28%)"/></linearGradient></defs><rect width="1600" height="600" fill="url(#g)"/><circle cx="1280" cy="300" r="240" fill="#c9a24b" opacity=".18"/><circle cx="1280" cy="300" r="150" fill="#c9a24b" opacity=".25"/></svg>`); return '/uploads/seed/' + file + '.svg'; };

const OLD_PARENTS = ['Cookware', 'Kitchen Appliances', 'Kitchen Accessories', 'Dining & Serving', 'Drinkware', 'Lunch Boxes', 'Storage Containers', 'Bulk Orders'];
const OLD_BRANDS = ['Prestige', 'Butterfly', 'Preethi', 'Pigeon', 'Hawkins', 'Vidiem', 'Milton'];
const OLD_COMBOS = ['Lunch Bag Combo', 'Kitchen Starter Combo', 'Dining Gift Set'];
const OLD_COLLECTIONS = ['Lunch Bag Combos', 'Cooking Essentials', 'School Lunch Essentials', 'Kitchen Storage'];

// [parent, sub or null, name, brand, mrp, price, tags]
const CATALOG = [
  ['Furniture', 'Sofas', '3-Seater Fabric Sofa', 'Urban Oak', 32000, 24999, ['bestseller']],
  ['Furniture', 'Sofas', 'L-Shaped Corner Sofa', 'Urban Oak', 48000, 37999, ['trending']],
  ['Furniture', 'Sofas', 'Recliner Chair', 'Urban Oak', 22000, 17499, []],
  ['Furniture', 'Beds', 'Queen Size Wooden Bed', 'Urban Oak', 28000, 21999, ['bestseller']],
  ['Furniture', 'Beds', 'Single Bed with Storage', 'Urban Oak', 18000, 13999, []],
  ['Furniture', 'Tables', 'Study Table with Drawers', 'Urban Oak', 9500, 6999, ['bestseller']],
  ['Furniture', 'Tables', 'Coffee Table', 'Urban Oak', 6500, 4799, []],
  ['Furniture', 'Tables', '6-Seater Dining Table', 'Urban Oak', 26000, 19999, ['trending']],
  ['Furniture', 'Chairs', 'Ergonomic Office Chair', 'Urban Oak', 11000, 7999, ['bestseller']],
  ['Furniture', 'Chairs', 'Dining Chair (Set of 2)', 'Urban Oak', 7000, 5199, []],
  ['Furniture', 'Storage', '3-Door Wardrobe', 'Urban Oak', 24000, 18499, []],
  ['Furniture', 'Storage', 'Bedside Table', 'Urban Oak', 3500, 2599, []],
  ['Furniture', 'Storage', 'TV Unit', 'Urban Oak', 12000, 8999, []],
  ['Furniture', 'Storage', 'Bookshelf 5-Tier', 'Urban Oak', 6000, 4499, []],
  ['Electronics', 'Televisions', '43-inch Smart LED TV', 'Zenith', 32000, 23999, ['bestseller', 'trending']],
  ['Electronics', 'Televisions', '55-inch 4K Smart TV', 'Zenith', 55000, 41999, []],
  ['Electronics', 'Audio', 'Soundbar 2.1', 'Zenith', 9000, 6499, ['bestseller']],
  ['Electronics', 'Audio', 'Bluetooth Speaker', 'Zenith', 3500, 2299, ['trending']],
  ['Electronics', 'Audio', 'Wireless Earbuds', 'Zenith', 3000, 1999, ['bestseller']],
  ['Electronics', 'Mobiles & Accessories', 'Smartphone 6GB/128GB', 'Nova', 18000, 14999, []],
  ['Electronics', 'Mobiles & Accessories', 'Fast Charger 33W', 'Nova', 1200, 799, []],
  ['Electronics', 'Mobiles & Accessories', 'Power Bank 20000mAh', 'Nova', 2500, 1799, []],
  ['Electronics', 'Home Appliances', 'Ceiling Fan 1200mm', 'Nova', 3800, 2899, []],
  ['Electronics', 'Home Appliances', 'Split AC 1.5 Ton', 'Nova', 48000, 36999, ['trending']],
  ['Electronics', 'Lighting', 'LED Desk Lamp', 'Nova', 1500, 999, []],
  ['Electronics', 'Lighting', 'Smart Bulb Pack (4)', 'Nova', 1800, 1299, []],
  ['Combos & Gift Sets', null, 'Home Office Starter Set', 'Nova', 21000, 15999, ['combo']],
  ['Combos & Gift Sets', null, 'Home Theatre Bundle', 'Zenith', 49000, 36999, ['combo']],
];
const COMBOS = [
  ['Home Office Combo', 'Pick a desk, a chair and a lamp. The combo discount is applied automatically.', 210, 'percent', 10, [['Desk', /study table/i], ['Chair', /office chair/i], ['Lamp', /desk lamp/i]]],
  ['Entertainment Combo', 'Choose a TV, a speaker and an accessory and save on the bundle.', 260, 'percent', 8, [['TV', /smart.*tv/i], ['Sound', /soundbar|bluetooth speaker/i], ['Accessory', /earbuds|power bank/i]]],
  ['Bedroom Combo', 'A bed, a wardrobe and a bedside table at a combo price.', 30, 'percent', 7, [['Bed', /wooden bed|single bed/i], ['Wardrobe', /wardrobe/i], ['Bedside table', /bedside/i]]],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });

  // 1. remove demo data
  const pr = await M.Product.deleteMany({ sku: /^(DEMO|SKU)-/ });
  const cb = await M.Combo.deleteMany({ title: { $in: OLD_COMBOS } });
  const co = await M.Collection.deleteMany({ title: { $in: OLD_COLLECTIONS } });
  const parents = await M.Category.find({ name: { $in: OLD_PARENTS }, parent: null });
  const subs = await M.Category.find({ parent: { $in: parents.map((c) => c._id) } });
  let removedCats = 0; const keptCats = [];
  for (const c of [...subs, ...parents]) {
    if ((await M.Product.countDocuments({ category: c._id })) || (await M.Category.countDocuments({ parent: c._id }))) { keptCats.push(c.name); continue; }
    await M.Category.deleteOne({ _id: c._id }); removedCats++;
  }
  let removedBrands = 0;
  for (const b of await M.Brand.find({ name: { $in: OLD_BRANDS } })) { if (!b.logo && !(await M.Product.countDocuments({ brand: b._id }))) { await M.Brand.deleteOne({ _id: b._id }); removedBrands++; } }

  // 2. banners + settings text that came from the demo seed
  const bans = await M.Banner.find({ image: /^\/uploads\/seed\/b\d/ }).sort({ order: 1 });
  const bt = [['Furniture and electronics, up to 35% off', 'Sofas, beds, TVs, audio and more', '/shop', 350], ['Build your own combo', 'Pick your favourites and save on every bundle', '/combos', 210]];
  for (const [i, b] of bans.slice(0, 2).entries()) { b.title = bt[i][0]; b.subtitle = bt[i][1]; b.link = bt[i][2]; b.image = banner('b' + (i + 1), bt[i][3]); await b.save(); }
  const st = await M.Setting.findOne({ key: 'main' });
  if (st) {
    if (st.tagline === 'Quality home & kitchen essentials') st.tagline = 'Furniture, electronics and combo offers';
    if ((st.popularSearches || []).includes('Pressure cooker')) st.popularSearches = ['Sofa', 'Smart TV', 'Study table'];
    await st.save();
  }

  // 3. create the new demo catalogue
  const cats = {};
  const cat = async (name, parent) => {
    const k = name + '|' + (parent ? parent._id : ''); if (cats[k]) return cats[k];
    let c = await M.Category.findOne({ name, parent: parent ? parent._id : null });
    if (!c) { const n = await M.Category.countDocuments(); c = await M.Category.create({ name, parent: parent ? parent._id : null, order: n, image: art('cat-' + M.slugify(name), name, (n * 53 + 200) % 360), description: parent ? undefined : name === 'Combos & Gift Sets' ? 'Bundles with a combo discount' : 'Shop ' + name.toLowerCase() }); }
    return (cats[k] = c);
  };
  const brands = {};
  const brand = async (name) => brands[name] || (brands[name] = (await M.Brand.findOne({ name })) || (await M.Brand.create({ name })));
  let added = 0;
  for (const [i, [pc, sc, name, br, mrp, price, tags]] of CATALOG.entries()) {
    const slug = M.slugify(name); if (await M.Product.findOne({ slug })) continue;
    const parent = await cat(pc), c = sc ? await cat(sc, parent) : parent, hue = (i * 37 + 200) % 360;
    await M.Product.create({ name, category: c._id, brand: (await brand(br))._id, mrp, price, tags, featured: i % 4 === 0, stock: 8 + (i % 15), sku: 'DEMO-' + (3000 + i), description: `${name}. Demo product: replace the details, price and photos in Admin > Products.`, images: [art(slug + '-1', name, hue, br), art(slug + '-2', name, hue + 20, br)] });
    added++;
  }
  const ids = async (rx) => (await M.Product.find({ name: rx, active: true, 'variants.0': { $exists: false } }, '_id')).map((x) => x._id);
  let combos = 0;
  for (const [i, [title, description, hue, discountType, discountValue, slotDefs]] of COMBOS.entries()) {
    if (await M.Combo.findOne({ title })) continue;
    const slots = []; for (const [label, rx] of slotDefs) slots.push({ label, options: await ids(rx) });
    if (slots.some((s) => !s.options.length)) { console.log('Skipped combo (missing products):', title); continue; }
    await M.Combo.create({ title, description, image: art('combo-' + M.slugify(title), title, hue), slots, discountType, discountValue, order: i }); combos++;
  }
  console.log(`Removed: ${pr.deletedCount} demo products, ${cb.deletedCount} combos, ${co.deletedCount} collections, ${removedCats} old categories, ${removedBrands} demo brands.`);
  if (keptCats.length) console.log('Kept old categories that still have your products:', keptCats.join(', '));
  console.log(`Added: ${added} demo products and ${combos} demo combos in Furniture, Electronics and Combos & Gift Sets.`);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
