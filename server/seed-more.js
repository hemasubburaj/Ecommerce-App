// Adds ~30 more DEMO products across the 9 store categories + 3 demo combos. Safe to run more than once.
// Prices are made-up demo values and the images are generated placeholders: replace both in Admin.
require('dotenv').config();
const mongoose = require('mongoose'), fs = require('fs'), path = require('path');
const M = require('./models');
const dir = path.join(__dirname, 'uploads', 'seed'); fs.mkdirSync(dir, { recursive: true });
const art = (file, label, hue, sub = '') => {
  const safe = String(label).replace(/&/g, 'and');
  fs.writeFileSync(path.join(dir, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},38%,92%)"/><stop offset="1" stop-color="hsl(${hue},45%,78%)"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="360" r="190" fill="hsl(${hue},40%,30%)" opacity=".9"/><circle cx="400" cy="360" r="120" fill="hsl(${hue},45%,88%)"/><text x="400" y="610" font-family="Georgia,serif" font-size="42" text-anchor="middle" fill="hsl(${hue},40%,22%)">${safe}</text><text x="400" y="665" font-family="Arial" font-size="28" text-anchor="middle" fill="hsl(${hue},30%,32%)">${sub}</text></svg>`);
  return '/uploads/seed/' + file + '.svg';
};
// [parent category, sub category (or null), name, brand, mrp, price, tags]
const CATALOG = [
  ['Cookware', 'Pressure Cookers', 'Pressure Cooker 3L', 'Prestige', 1900, 1449, ['bestseller']],
  ['Cookware', 'Pressure Cookers', 'Pressure Cooker 7L', 'Hawkins', 3400, 2699, []],
  ['Cookware', 'Kadai & Pans', 'Non-stick Frying Pan 26cm', 'Pigeon', 1100, 799, []],
  ['Cookware', 'Kadai & Pans', 'Deep Kadai 28cm', 'Prestige', 1500, 1099, ['trending']],
  ['Cookware', 'Tawas', 'Non-stick Dosa Tawa 28cm', 'Butterfly', 899, 649, ['bestseller']],
  ['Cookware', 'Tawas', 'Iron Roti Tawa', 'Vidiem', 700, 549, []],
  ['Kitchen Appliances', 'Mixer Grinders', 'Mixer Grinder 550W', 'Butterfly', 3800, 2999, []],
  ['Kitchen Appliances', 'Induction Cooktops', 'Induction Cooktop 1800W', 'Pigeon', 2800, 2199, []],
  ['Kitchen Appliances', 'Kettles', 'Electric Kettle 1.5L', 'Prestige', 1600, 1199, ['trending']],
  ['Kitchen Appliances', 'Makers & Fryers', 'Sandwich Maker', 'Pigeon', 1700, 1299, []],
  ['Kitchen Appliances', 'Makers & Fryers', 'Air Fryer 4L', 'Preethi', 8500, 6499, ['trending']],
  ['Kitchen Accessories', 'Cutlery & Tools', 'Stainless Steel Knife Set', 'Vidiem', 799, 599, []],
  ['Kitchen Accessories', 'Cutlery & Tools', 'Kitchen Tool Set (6 pcs)', 'Pigeon', 999, 749, ['bestseller']],
  ['Kitchen Accessories', 'Racks & Organisers', 'Dish Drainer Rack', 'Vidiem', 1299, 899, []],
  ['Kitchen Accessories', 'Racks & Organisers', 'Masala Box 7 Container', 'Milton', 899, 649, ['bestseller']],
  ['Dining & Serving', 'Dinner Sets', 'Dinner Set 32 pcs', 'Vidiem', 3999, 2899, []],
  ['Dining & Serving', 'Serving', 'Serving Bowl Set (3 pcs)', 'Vidiem', 1199, 849, []],
  ['Dining & Serving', 'Serving', 'Steel Serving Spoon Set', 'Vidiem', 499, 349, []],
  ['Drinkware', 'Bottles', 'Water Bottle 750ml', 'Milton', 449, 329, ['bestseller']],
  ['Drinkware', 'Bottles', 'Sipper Bottle 500ml', 'Milton', 399, 299, []],
  ['Drinkware', 'Flasks', 'Insulated Flask 1L', 'Milton', 1599, 1199, ['trending']],
  ['Drinkware', 'Glasses & Tumblers', 'Steel Tumbler Set (6 pcs)', 'Vidiem', 699, 499, []],
  ['Lunch Boxes', 'Steel Lunch Boxes', 'Steel Lunch Box 2-Tier', 'Milton', 749, 549, []],
  ['Lunch Boxes', 'Steel Lunch Boxes', 'Insulated Lunch Box 3 Containers', 'Milton', 1099, 799, ['bestseller']],
  ['Lunch Boxes', 'Lunch Bags', 'Lunch Bag with Strap', 'Milton', 549, 399, []],
  ['Lunch Boxes', 'Lunch Bags', 'Cooler Lunch Bag', 'Milton', 699, 499, []],
  ['Storage Containers', 'Airtight Jars', 'Airtight Container Set (12 pcs)', 'Pigeon', 1299, 949, []],
  ['Storage Containers', 'Airtight Jars', 'Glass Storage Jar Set', 'Milton', 1499, 1099, []],
  ['Combos & Gift Sets', null, 'Lunch Gift Set', 'Milton', 1999, 1499, ['combo']],
  ['Combos & Gift Sets', null, 'Kitchen Gift Hamper', 'Prestige', 3999, 2999, ['combo']],
  ['Bulk Orders', null, 'Bulk Pack - Steel Plates (12 pcs)', 'Vidiem', 2400, 1799, []],
  ['Bulk Orders', null, 'Bulk Pack - Steel Glasses (24 pcs)', 'Vidiem', 1800, 1399, []],
];
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const cats = {};
  const cat = async (name, parent) => {
    const k = name + '|' + (parent ? parent._id : ''); if (cats[k]) return cats[k];
    let c = await M.Category.findOne({ name, parent: parent ? parent._id : null });
    if (!c) { const n = await M.Category.countDocuments(); c = await M.Category.create({ name, parent: parent ? parent._id : null, order: n, image: art('cat-' + M.slugify(name), name, (n * 37) % 360), description: parent ? undefined : 'Shop ' + name.toLowerCase() }); }
    return (cats[k] = c);
  };
  const brands = {};
  const brand = async (name) => brands[name] || (brands[name] = (await M.Brand.findOne({ name })) || (await M.Brand.create({ name })));
  let added = 0;
  for (const [i, [pc, sc, name, br, mrp, price, tags]] of CATALOG.entries()) {
    const slug = M.slugify(name); if (await M.Product.findOne({ slug })) continue;
    const parent = await cat(pc), c = sc ? await cat(sc, parent) : parent, hue = (i * 41 + 15) % 360;
    await M.Product.create({ name, category: c._id, brand: (await brand(br))._id, mrp, price, tags, featured: i % 5 === 0, stock: 10 + (i % 20), sku: 'DEMO-' + (2000 + i), description: `${name} from ${br}. Demo product: replace the details, price and photos in Admin > Products.`, images: [art(slug + '-1', name, hue, br), art(slug + '-2', name, hue + 20, br)] });
    added++;
  }
  const ids = async (rx) => (await M.Product.find({ name: rx, active: true, 'variants.0': { $exists: false } }, '_id')).map((x) => x._id);
  const COMBOS = [
    ['Lunch Bag Combo', 'Pick a bag, a lunch box and a bottle. The more you bundle, the more you save.', 12, 'percent', 10, [['Lunch bag', /lunch bag/i], ['Lunch box', /lunch box/i], ['Water bottle', /bottle/i]]],
    ['Kitchen Starter Combo', 'Choose a cooker, a kadai and a tawa for your new kitchen.', 30, 'percent', 8, [['Pressure cooker', /pressure cooker/i], ['Kadai or pan', /kadai|frying pan/i], ['Tawa', /tawa/i]]],
    ['Dining Gift Set', 'A dinner set, a serving set and tumblers, with a flat discount.', 200, 'fixed', 200, [['Dinner set', /dinner set/i], ['Serving set', /serving/i], ['Tumblers', /tumbler/i]]],
  ];
  let combos = 0;
  for (const [i, [title, description, hue, discountType, discountValue, slotDefs]] of COMBOS.entries()) {
    if (await M.Combo.findOne({ title })) continue;
    const slots = []; for (const [label, rx] of slotDefs) slots.push({ label, options: await ids(rx) });
    if (slots.some((s) => !s.options.length)) { console.log('Skipped combo (missing products):', title); continue; }
    await M.Combo.create({ title, description, image: art('combo-' + M.slugify(title), title, hue), slots, discountType, discountValue, order: i }); combos++;
  }
  console.log(`Added ${added} demo products and ${combos} demo combos.`); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
