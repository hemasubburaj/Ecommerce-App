// Adds ONE demo "set" combo (many items, each with its own image and quantity) using the demo products' images.
// Run after `npm run seed:catalog`. Replace the content from Admin > Products.
require('dotenv').config();
const mongoose = require('mongoose');
const M = require('./models');
const GROUPS = [
  ['Living Room', [['3-Seater Fabric Sofa', 1], ['Coffee Table', 1], ['TV Unit', 1], ['Recliner Chair', 1], ['43-inch Smart LED TV', 1], ['Soundbar 2.1', 1]]],
  ['Bedroom', [['Queen Size Wooden Bed', 1], ['3-Door Wardrobe', 1], ['Bedside Table', 2], ['Ceiling Fan 1200mm', 1]]],
  ['Dining', [['6-Seater Dining Table', 1], ['Dining Chair (Set of 2)', 3]]],
  ['Study and Work', [['Study Table with Drawers', 1], ['Ergonomic Office Chair', 1], ['Bookshelf 5-Tier', 1], ['LED Desk Lamp', 1]]],
  ['Gadgets', [['Bluetooth Speaker', 1], ['Wireless Earbuds', 2], ['Power Bank 20000mAh', 1], ['Fast Charger 33W', 2], ['Smart Bulb Pack (4)', 2]]],
];
(async () => {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  const title = 'New Home Complete Set';
  if (await M.Product.findOne({ slug: M.slugify(title) })) { console.log('Demo set already exists.'); return process.exit(0); }
  const cat = await M.Category.findOne({ name: 'Combos & Gift Sets' });
  const brand = (await M.Brand.findOne({ name: 'Nova' })) || (await M.Brand.create({ name: 'Nova' }));
  const setContents = [], images = [], missing = [];
  for (const [group, items] of GROUPS) {
    const out = [];
    for (const [name, qty] of items) {
      const p = await M.Product.findOne({ name });
      if (!p) missing.push(name);
      out.push({ name, qty, ref: p ? p.sku : '', image: p && p.images[0], slug: p && p.slug });
      if (p && p.images[0] && !images.includes(p.images[0])) images.push(p.images[0]);
    }
    setContents.push({ group, items: out });
  }
  await M.Product.create({
    name: title, category: cat ? cat._id : null, brand: brand._id, mrp: 259999, price: 199999, stock: 5, sku: 'DEMO-SET-1', tags: ['combo'], featured: true, images,
    description: 'A complete set for a new home: living room, bedroom, dining, study and gadgets in one fixed-price combo. Demo product: replace the details, price and photos in Admin > Products.',
    highlights: ['Everything for a new home in one order', 'Every item in the set is shown below with its photo and quantity', 'One fixed combo price, delivered together'],
    idealFor: ['New home setup', 'Housewarming', 'Wedding gifting'], setContents,
  });
  if (missing.length) console.log('Items without a matching demo product (no image):', missing.join(', '));
  console.log('Added the demo set: ' + title); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
