// Shows all categories and repairs the "Combos" menu item (must be a top-level, active category).
require('dotenv').config();
const mongoose = require('mongoose');
const M = require('./models');
(async () => {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  const all = await M.Category.find({}); const byId = {}; all.forEach((c) => { byId[String(c._id)] = c; });
  const show = async (title) => {
    console.log('\n' + title);
    const rows = await M.Category.find({}); rows.sort((a, b) => (a.parent ? 1 : 0) - (b.parent ? 1 : 0) || (a.order || 0) - (b.order || 0));
    for (const c of rows) {
      const n = await M.Product.countDocuments({ category: c._id }); const p = c.parent && (byId[String(c.parent)] || rows.find((x) => String(x._id) === String(c.parent)));
      console.log(`${c.parent ? '    ' : ''}${c.name}  [slug: ${c.slug}]  ${c.parent ? '(sub-category of ' + (p ? p.name : '?') + ')' : '(top level)'}  ${c.active === false ? 'INACTIVE' : 'active'}  products: ${n}`);
    }
  };
  await show('Categories in your database now:');

  let combos = (await M.Category.findOne({ slug: 'combos' })) || (await M.Category.findOne({ name: 'Combos', parent: null })) || (await M.Category.findOne({ name: 'Combos & Gift Sets', parent: null }));
  if (!combos) { combos = await M.Category.create({ name: 'Combos', description: 'Complete sets at one combo price' }); console.log('\nCreated the top-level Combos category.'); }
  const changes = [];
  if (combos.parent) { combos.parent = null; changes.push('made it a top-level category'); }
  if (combos.active === false) { combos.active = true; changes.push('switched it to active'); }
  if (combos.name !== 'Combos') { combos.name = 'Combos'; changes.push('renamed it to Combos'); }
  if (changes.length) { combos.order = 2; await combos.save(); console.log('\nCombos category: ' + changes.join(', ') + '.'); } else console.log('\nThe Combos category was already top-level and active.');

  for (const [i, name] of ['Paathiram Combos', 'Furniture Combos', 'Appliance Combos'].entries()) {
    let s = await M.Category.findOne({ name, parent: combos._id });
    if (!s) {
      s = await M.Category.findOne({ name });
      if (s) { s.parent = combos._id; console.log(`Moved "${name}" under Combos.`); }
      else { try { s = await M.Category.create({ name, parent: combos._id }); } catch (e) { s = await M.Category.create({ name, slug: M.slugify(name) + '-' + Date.now().toString(36), parent: combos._id }); } console.log(`Created "${name}" under Combos.`); }
    }
    if (s.active === false) s.active = true; s.order = i; await s.save();
  }
  await show('Categories after the repair:');
  console.log('\nDone. Refresh the website: Combos now appears in the menu.'); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
