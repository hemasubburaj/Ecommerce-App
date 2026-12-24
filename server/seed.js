// Creates the admin user + SAMPLE demo catalogue. Replace/delete the demo data from the admin panel.
require('dotenv').config();
const mongoose = require('mongoose'), bcrypt = require('bcryptjs'), fs = require('fs'), path = require('path');
const M = require('./models');
const dir = path.join(__dirname, 'uploads', 'seed'); fs.mkdirSync(dir, { recursive: true });
const art = (file, label, hue, sub = '') => {
  fs.writeFileSync(path.join(dir, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},38%,92%)"/><stop offset="1" stop-color="hsl(${hue},45%,78%)"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="360" r="190" fill="hsl(${hue},40%,30%)" opacity=".9"/><circle cx="400" cy="360" r="120" fill="hsl(${hue},45%,88%)"/><text x="400" y="610" font-family="Georgia,serif" font-size="46" text-anchor="middle" fill="hsl(${hue},40%,22%)">${label}</text><text x="400" y="665" font-family="Arial" font-size="28" text-anchor="middle" fill="hsl(${hue},30%,32%)">${sub}</text></svg>`);
  return '/uploads/seed/' + file + '.svg';
};
const banner = (file, t, hue) => {
  fs.writeFileSync(path.join(dir, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a0f1b"/><stop offset="1" stop-color="hsl(${hue},45%,28%)"/></linearGradient></defs><rect width="1600" height="600" fill="url(#g)"/><circle cx="1280" cy="300" r="240" fill="#c9a24b" opacity=".18"/><circle cx="1280" cy="300" r="150" fill="#c9a24b" opacity=".25"/></svg>`);
  return '/uploads/seed/' + file + '.svg';
};
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  if (!(await M.User.findOne({ email }))) await M.User.create({ name: 'Admin', email, password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'ChangeMe@123', 10), role: 'admin' });
  await M.Setting.findOneAndUpdate({ key: 'main' }, { $setOnInsert: { key: 'main', storeName: 'Your Store', tagline: 'Quality home & kitchen essentials', announcements: ['Free delivery on orders above ₹999', 'Secure online payments', 'Festival offers are live'], codEnabled: true, whatsapp: '', aboutTitle: 'About our store', aboutText: 'Edit this text from Admin → Website Settings.', policyShipping: 'Edit from Admin → Website Settings.', policyPrivacy: 'Edit from Admin → Website Settings.', policyRefund: 'Edit from Admin → Website Settings.', policyTerms: 'Edit from Admin → Website Settings.', shippingInfo: 'Orders are dispatched within 1–2 business days.', returnInfo: 'Returns accepted within 7 days of delivery for unused items.', popularSearches: ['Pressure cooker', 'Lunch box', 'Mixer grinder'] } }, { upsert: true });
  if (await M.Product.countDocuments()) { console.log('Catalogue already has products — skipped demo data.'); return process.exit(0); }

  const tree = { Cookware: ['Pressure Cookers', 'Kadai & Pans', 'Tawas'], 'Kitchen Appliances': ['Mixer Grinders', 'Induction Cooktops'], 'Lunch Boxes': ['Steel Lunch Boxes', 'Lunch Bags'], 'Storage Containers': ['Airtight Jars'], Drinkware: ['Bottles', 'Flasks'], 'Dining & Serving': ['Dinner Sets'] };
  const cats = {}; let o = 0, h = 8;
  for (const [n, kids] of Object.entries(tree)) {
    const c = await M.Category.create({ name: n, order: o++, image: art('cat-' + M.slugify(n), n, (h += 38)), description: `Shop ${n.toLowerCase()}` }); cats[n] = c;
    for (const k of kids) cats[k] = await M.Category.create({ name: k, parent: c._id, order: o++, image: art('cat-' + M.slugify(k), k, h) });
  }
  const brands = {}; let bo = 0; for (const b of ['Prestige', 'Butterfly', 'Preethi', 'Pigeon', 'Hawkins', 'Vidiem', 'Milton']) brands[b] = await M.Brand.create({ name: b, order: bo++ }); // add real logos in Admin → Brands
  const P = [
    ['Pressure Cooker 5L', 'Pressure Cookers', 'Prestige', 2400, 1799, ['bestseller'], [['Capacity', '5 L'], ['Material', 'Aluminium']]],
    ['Induction Base Cooker 3L', 'Pressure Cookers', 'Hawkins', 3100, 2399, ['trending']],
    ['Non-stick Kadai 24cm', 'Kadai & Pans', 'Pigeon', 1200, 799, ['bestseller']],
    ['Cast Iron Tawa', 'Tawas', 'Vidiem', 999, 749, []],
    ['Mixer Grinder 750W', 'Mixer Grinders', 'Preethi', 5500, 4299, ['bestseller', 'trending'], [['Power', '750 W'], ['Jars', '3']]],
    ['Wet Grinder 2L', 'Mixer Grinders', 'Butterfly', 6200, 4899, []],
    ['Induction Cooktop 2000W', 'Induction Cooktops', 'Prestige', 3200, 2599, ['trending']],
    ['Steel Lunch Box 3-Tier', 'Steel Lunch Boxes', 'Milton', 899, 649, ['bestseller']],
    ['Insulated Lunch Bag', 'Lunch Bags', 'Milton', 599, 449, []],
    ['Airtight Jar Set (6 pcs)', 'Airtight Jars', 'Pigeon', 799, 599, []],
    ['Steel Water Bottle 1L', 'Bottles', 'Milton', 549, 399, ['bestseller']],
    ['Vacuum Flask 750ml', 'Flasks', 'Milton', 1199, 899, []],
    ['Dinner Set 24 pcs', 'Dinner Sets', 'Vidiem', 2999, 2199, []],
    ['Steel Idli Cooker', 'Pressure Cookers', 'Butterfly', 1500, 1099, []],
  ];
  const made = [];
  for (const [i, [name, cat, br, mrp, price, tags, specs]] of P.entries()) {
    const hue = (i * 29 + 10) % 360, slug = M.slugify(name);
    made.push(await M.Product.create({ name, category: cats[cat]._id, brand: brands[br]._id, mrp, price, tags, featured: i % 3 === 0, stock: 15 + i, sku: 'SKU-' + (1000 + i), description: `${name} from ${br}. Demo product — replace images and details in Admin → Products.`, images: [art(slug + '-1', name, hue, br), art(slug + '-2', name, hue + 20, br)], specs: (specs || []).map(([k, v]) => ({ k, v })), variants: i === 7 ? [{ label: '2-Tier', price: 549, stock: 10 }, { label: '3-Tier', price: 649, stock: 12 }] : [] }));
  }
  await M.Banner.create([{ title: 'Kitchen essentials, up to 35% off', subtitle: 'Cookware, appliances and more from trusted brands', image: banner('b1', '', 350), link: '/shop?tag=bestseller', order: 0 }, { title: 'Lunch box combos', subtitle: 'Everything for school and office in one pack', image: banner('b2', '', 20), link: '/shop', order: 1 }]);
  await M.Collection.create([
    { title: 'Lunch Bag Combos', type: 'combo', description: 'Everything you need in one convenient package.', includes: ['Insulated lunch bag', 'Steel lunch box', 'Water bottle'], products: made.filter((p) => /Lunch|Bottle/.test(p.name)).map((p) => p._id), image: art('combo', 'Lunch Combos', 12) },
    { title: 'Cooking Essentials', type: 'need', description: 'Cookers, kadai and tawa for everyday meals', image: art('need-cook', 'Cooking Essentials', 30), products: made.slice(0, 4).map((p) => p._id), order: 1 },
    { title: 'School Lunch Essentials', type: 'need', description: 'Boxes and bottles kids love', image: art('need-school', 'School Lunch', 150), products: made.slice(7, 11).map((p) => p._id), order: 2 },
    { title: 'Kitchen Storage', type: 'need', description: 'Keep staples fresh and organised', image: art('need-store', 'Kitchen Storage', 200), products: [made[9]._id], order: 3 },
  ]);
  await M.Coupon.create({ code: 'WELCOME10', type: 'percent', value: 10, minOrder: 500 });
  console.log(`Done. Admin: ${email}  |  Coupon: WELCOME10`); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
