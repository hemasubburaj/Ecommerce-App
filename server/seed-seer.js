// Adds ONE large demo combo: Kalyana Seervarisai set (100+ pieces).
// Photos are generated placeholders and prices are demo values. Replace them in Admin > Products.
require('dotenv').config();
const mongoose = require('mongoose'), fs = require('fs'), path = require('path');
const M = require('./models');
const dir = path.join(__dirname, 'uploads', 'seed'); fs.mkdirSync(dir, { recursive: true });
const hueOf = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
const art = (file, label, hue, sub = '') => {
  const safe = String(label).replace(/&/g, 'and').replace(/</g, '');
  fs.writeFileSync(path.join(dir, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},38%,92%)"/><stop offset="1" stop-color="hsl(${hue},45%,78%)"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="350" r="190" fill="hsl(${hue},40%,30%)" opacity=".9"/><circle cx="400" cy="350" r="120" fill="hsl(${hue},45%,88%)"/><text x="400" y="610" font-family="Georgia,serif" font-size="38" text-anchor="middle" fill="hsl(${hue},40%,22%)">${safe}</text><text x="400" y="665" font-family="Arial" font-size="28" text-anchor="middle" fill="hsl(${hue},30%,32%)">${sub}</text></svg>`);
  return '/uploads/seed/' + file + '.svg';
};
// [group, [[item, qty], ...]]  (qty defaults to 1)
const GROUPS = [
  ['Pooja Items', [['Kuthu Vilakku', 2], ['Kamatchi Vilakku'], ['Kumkum Box'], ['Pooja Plate'], ['Pooja Bell'], ['Theertha Sombu'], ['Theertha Spoon'], ['Flower Urli'], ['Wedding Thambalam'], ['Chandan Bowl', 2], ['Sambrani Stand'], ['Agarbatti Stand'], ['Aarthi Plate']]],
  ['Cooking Vessels', [['Pressure Cooker 3L'], ['Pressure Cooker 5L'], ['Idli Pot'], ['Idiyappam Press'], ['Steel Kadai Large'], ['Steel Kadai Small'], ['Sauce Pan', 2], ['Rice Pot', 2], ['Dal Pot'], ['Sambar Pot'], ['Milk Boiler'], ['Steamer Pot'], ['Biryani Pot'], ['Tea Pan'], ['Ghee Pan'], ['Pressure Pan']]],
  ['Ladles and Kitchen Tools', [['Dosa Ladle'], ['Kulambu Ladle Big', 2], ['Kulambu Ladle Small', 2], ['Rice Ladle'], ['Oval Ladle', 2], ['Pan Ladle'], ['Spatula'], ['Vadai Strainer'], ['Tea Strainer'], ['Idli Spoon'], ['Coconut Scraper'], ['Wooden Churner'], ['Rolling Pin'], ['Chapati Roller']]],
  ['Dining and Serving', [['Rice Plate', 4], ['Dinner Plate', 4], ['Snacks Plate', 4], ['Tiffin Plate', 2], ['Water Tumbler', 6], ['Tea Tumbler', 6], ['Juice Tumbler', 2], ['Tea Cup', 4], ['Payasam Bowl', 4], ['Katori Bowl', 6], ['Serving Dish'], ['Serving Spoon Set'], ['Fork Set'], ['Water Jug']]],
  ['Storage and Containers', [['Masala Dabba'], ['Ghee Pot'], ['Oil Can'], ['Mavu Dabba'], ['Sugar Container'], ['Salt Jar'], ['Pickle Jar'], ['Tiffin Box Two Tier'], ['Lunch Box'], ['Storage Container Set'], ['Water Pot'], ['Measuring Padi Set']]],
  ['Appliances and Cookware', [['Mixer Grinder'], ['Wet Grinder'], ['Aluminium Cooker'], ['Non-stick Kadai'], ['Non-stick Fry Pan'], ['Dosa Tawa'], ['Paniyara Pan'], ['Wooden Cutting Board']]],
  ['Utility Accessories', [['Vegetable Peeler'], ['Orange Juicer'], ['Plastic Sieve'], ['Grater'], ['Kitchen Tripod Stand'], ['Dish Rack']]],
];
(async () => {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  const total = GROUPS.reduce((a, [, items]) => a + items.reduce((b, [, q]) => b + (q || 1), 0), 0);
  const kinds = GROUPS.reduce((a, [, items]) => a + items.length, 0);
  const title = `Kalyana Seervarisai Combo - ${total}-Piece Set (Demo)`;
  if (await M.Product.findOne({ slug: M.slugify(title) })) { console.log('This demo combo already exists.'); return process.exit(0); }

  const parent =
    (await M.Category.findOne({ slug: 'combos' })) ||
    (await M.Category.findOne({ name: 'Combos', parent: null })) ||
    (await M.Category.findOne({ name: 'Combos & Gift Sets', parent: null })) ||
    (await M.Category.create({
      name: 'Combos',
      image: art('cat-combos', 'Combos', 20),
      description: 'Complete sets at one combo price'
    }));
  const sub = (await M.Category.findOne({ name: 'Paathiram Combos', parent: parent._id })) || (await M.Category.create({ name: 'Paathiram Combos', parent: parent._id, image: art('cat-paathiram-combos', 'Paathiram Combos', 30) }));

  const hero = art('seer-hero', 'Kalyana Seervarisai Combo', 12, `${total} pieces`);
  const posters = [], itemImgs = [], setContents = [];
  for (const [gi, [group, items]] of GROUPS.entries()) {
    const pcs = items.reduce((b, [, q]) => b + (q || 1), 0);
    posters.push(art('seer-grp-' + gi, group, hueOf(group), `${pcs} pieces`));
    const out = [];
    for (const [name, qty] of items) {
      const image = art('seer-' + M.slugify(name), name, hueOf(name));
      out.push({ name, qty: qty || 1, ref: image, image }); itemImgs.push(image);
    }
    setContents.push({ group, items: out });
  }
  const images = [hero, ...posters, ...itemImgs];
  await M.Product.create({
    name: title, category: sub._id, mrp: 33000, price: 28999, stock: 5, sku: 'DEMO-SEER-1', tags: ['combo'], featured: true, images,
    description: `A complete ${total}-piece traditional wedding seervarisai combo: pooja items, cooking vessels, kitchen tools, dining and serving ware, storage containers, appliances and everyday accessories, all in one fixed-price package. Demo product: replace the details, price and photos in Admin > Products.`,
    highlights: [`Complete ${total}-piece set with ${kinds} different items`, 'Every item is shown below with its own photo and quantity', 'Pooja items, cooking vessels, serving ware, appliances and accessories together', 'One fixed combo price, delivered together'],
    idealFor: ['Traditional weddings', 'Seervarisai gifting', 'Bride and groom kitchen setup', 'Housewarming'], setContents,
  });
  console.log(`Added: ${title}`); console.log(`  ${images.length} gallery images, ${kinds} items, ${total} pieces, in Combos > Paathiram Combos.`); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
