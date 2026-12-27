require('dotenv').config();
const express = require('express'), cors = require('cors'), helmet = require('helmet'), rateLimit = require('express-rate-limit');
const mongoose = require('mongoose'), path = require('path'), fs = require('fs'), multer = require('multer');
const jwt = require('jsonwebtoken'), bcrypt = require('bcryptjs'), crypto = require('crypto');
const M = require('./models');

const SECRET = process.env.JWT_SECRET;
if (!SECRET) { console.error('JWT_SECRET is required in .env'); process.exit(1); }
const UP = path.join(__dirname, 'uploads'); fs.mkdirSync(UP, { recursive: true });
const app = express();
app.set('trust proxy', 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: { useDefaults: true, directives: {
    scriptSrc: ["'self'", 'https://checkout.razorpay.com'],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
    imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
    mediaSrc: ["'self'", 'blob:', 'https:'],
    frameSrc: ["'self'", 'https://www.instagram.com', 'https://www.youtube-nocookie.com', 'https://api.razorpay.com', 'https://checkout.razorpay.com', 'https://www.google.com'],
    connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com'],
    upgradeInsecureRequests: null,
  } },
}));
app.use(cors({
  origin: (origin, callback) => {
    const allowed = (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',').map(url => url.trim());

    if (!origin || allowed.includes(origin)) return callback(null, true);

    try {
      const host = new URL(origin).hostname;
      if (
        host === 'dheeranfurniture.netlify.app' ||
        host.endsWith('--dheeranfurniture.netlify.app')
      ) return callback(null, true);
    } catch (e) {}

    return callback(new Error('Not allowed by CORS'));
  }
}));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(UP, { maxAge: '7d' }));

// ---------- helpers ----------
const w = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const err = (status, message) => Object.assign(new Error(message), { status });
const sign = (u) => jwt.sign({ id: u._id, role: u.role }, SECRET, { expiresIn: '7d' });
const userOut = (u) => { const o = u.toObject(); delete o.password; delete o.resetToken; delete o.resetExpires; return o; };
const auth = (req, res, next) => {
  const h = req.headers.authorization;
  if (h && h.startsWith('Bearer ')) { try { const d = jwt.verify(h.slice(7), SECRET); if (d.role === 'admin' && d.aud === 'admin') req.user = d; } catch (e) { /* ignore */ } }
  next();
};
const need = (req, res, next) => (req.user ? next() : res.status(401).json({ message: 'Please log in to continue' }));
const admin = (req, res, next) => (req.user && req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admin access only' }));
const adm = [need, admin];
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
const getSettings = async () => (await M.Setting.findOne({ key: 'main' })) || (await M.Setting.create({ key: 'main' }));
const withBrandCat = (q) => q.populate('brand', 'name slug logo').populate('category', 'name slug');
app.use(auth);
app.use('/api/admin', require('./adminAuth')({ M, SECRET, w, err, userOut })); // separate admin router + gate

// ---------- generic CRUD for admin-managed collections ----------
function crud(name, Model, o = {}) {
  const r = express.Router();
  const flag = o.flag || 'active';
  r.get('/', w(async (req, res) => {
    const q = o.pub && !(req.query.all && req.user && req.user.role === 'admin') ? o.pub() : {};
    if (!(req.query.all && req.user && req.user.role === 'admin') && Model.schema.paths[flag]) q[flag] = true;
    let cur = Model.find(q).sort(o.sort || { order: 1, createdAt: -1 });
    if (o.pop) cur = cur.populate(o.pop);
    res.json(await cur.limit(Number(req.query.limit) || 500));
  }));
  r.get('/:id', w(async (req, res) => {
    let cur = Model.findById(req.params.id); if (o.pop) cur = cur.populate(o.pop);
    const d = await cur; if (!d) throw err(404, 'Not found'); res.json(d);
  }));
  const prep = (b) => {
    b = { ...b }; delete b._id; delete b.__v;
    ['startDate', 'endDate', 'parent', 'brand', 'category', 'product', 'expiry'].forEach((k) => { if (b[k] === '') b[k] = null; });
    return o.prep ? o.prep(b) : b;
  };
  r.post('/', adm, w(async (req, res) => { const d = await Model.create(prep(req.body)); if (o.after) await o.after(d); res.status(201).json(d); }));
  r.put('/:id', adm, w(async (req, res) => {
    const d = await Model.findByIdAndUpdate(req.params.id, prep(req.body), { new: true, runValidators: true });
    if (!d) throw err(404, 'Not found'); if (o.after) await o.after(d); res.json(d);
  }));
  r.delete('/:id', adm, w(async (req, res) => { const d = await Model.findByIdAndDelete(req.params.id); if (d && o.after) await o.after(d); res.json({ ok: true }); }));
  app.use('/api/' + name, r);
}

// ---------- auth ----------
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60 }));
app.post('/api/auth/register', w(async (req, res) => {
  throw err(403, 'Customer accounts are not used in this store');
  const { name, email, password, phone } = req.body;
  if (!name || name.trim().length < 2) throw err(400, 'Enter your name');
  if (!isEmail(email)) throw err(400, 'Enter a valid email');
  if (!password || password.length < 8) throw err(400, 'Password must be at least 8 characters');
  if (await M.User.findOne({ email: email.toLowerCase() })) throw err(409, 'An account with this email already exists');
  const u = await M.User.create({ name, email, phone, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(u), user: userOut(u) });
}));
app.post('/api/auth/login', w(async (req, res) => {
  throw err(410, 'Admin sign-in has moved to /admin/login');
  const u = await M.User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) throw err(401, 'Incorrect email or password');
  if (u.blocked) throw err(403, 'This account has been disabled');
  if (u.role !== 'admin') throw err(403, 'Only the store admin can log in here');
  res.json({ token: sign(u), user: userOut(u) });
}));
app.get('/api/auth/me', need, w(async (req, res) => { const u = await M.User.findById(req.user.id); if (!u) throw err(401, 'Session expired'); res.json(userOut(u)); }));
app.put('/api/auth/me', need, w(async (req, res) => {
  const { name, phone, addresses } = req.body; const u = await M.User.findById(req.user.id);
  if (name) u.name = name; if (phone !== undefined) u.phone = phone; if (Array.isArray(addresses)) u.addresses = addresses.slice(0, 10);
  await u.save(); res.json(userOut(u));
}));
app.post('/api/auth/forgot', w(async (req, res) => {
  const u = await M.User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (u) {
    const t = crypto.randomBytes(24).toString('hex');
    u.resetToken = crypto.createHash('sha256').update(t).digest('hex'); u.resetExpires = Date.now() + 3600e3; await u.save();
    // TODO: send this link by email (Resend / Nodemailer). Logged for now so you can test the flow.
    console.log('PASSWORD RESET LINK:', `${(process.env.CLIENT_URL || '').split(',')[0]}/reset/${t}`);
  }
  res.json({ message: 'If that email is registered, a reset link has been sent.' });
}));
app.post('/api/auth/reset/:token', w(async (req, res) => {
  if (!req.body.password || req.body.password.length < 8) throw err(400, 'Password must be at least 8 characters');
  const h = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const u = await M.User.findOne({ resetToken: h, resetExpires: { $gt: Date.now() } });
  if (!u) throw err(400, 'This reset link is invalid or has expired');
  u.password = await bcrypt.hash(req.body.password, 10); u.resetToken = undefined; u.resetExpires = undefined; await u.save();
  res.json({ message: 'Password updated. You can log in now.' });
}));

// ---------- wishlist ----------
app.get('/api/wishlist', need, w(async (req, res) => { const u = await M.User.findById(req.user.id).populate({ path: 'wishlist', populate: { path: 'brand', select: 'name' } }); res.json(u.wishlist.filter((p) => p.active)); }));
app.post('/api/wishlist/:id', need, w(async (req, res) => {
  const u = await M.User.findById(req.user.id); const id = req.params.id;
  const has = u.wishlist.some((x) => String(x) === id); u.wishlist = has ? u.wishlist.filter((x) => String(x) !== id) : [...u.wishlist, id];
  await u.save(); res.json(u.wishlist.map(String));
}));

// ---------- categories (with product counts) ----------
app.get('/api/categories', w(async (req, res) => {
  const all = req.query.all && req.user && req.user.role === 'admin';
  const cats = await M.Category.find(all ? {} : { active: true }).sort({ order: 1, name: 1 }).lean();
  const counts = await M.Product.aggregate([{ $match: { active: true } }, { $group: { _id: '$category', n: { $sum: 1 }, min: { $min: '$price' } } }]);
  const map = {}, mins = {}; counts.forEach((c) => { map[String(c._id)] = c.n; mins[String(c._id)] = c.min; });
  cats.forEach((c) => { c.count = map[String(c._id)] || 0; c.minPrice = mins[String(c._id)]; });
  cats.forEach((c) => { if (c.parent) { const p = cats.find((x) => String(x._id) === String(c.parent)); if (p) { p.count += c.count; if (c.minPrice != null && (p.minPrice == null || c.minPrice < p.minPrice)) p.minPrice = c.minPrice; } } });
  res.json(cats);
}));
crud('categories', M.Category);
crud('brands', M.Brand);

// ---------- products ----------
// Set products: each item may reference an existing product by SKU/slug (image + link are filled in) or an image URL.
const URLISH = /^(https?:\/\/|\/uploads\/)/;
const resolveSet = async (b) => {
  if (!Array.isArray(b.setContents)) return b;
  b.setContents = b.setContents.map((g) => ({ group: String(g.group || '').trim(), items: (g.items || []).filter((i) => i && String(i.name || '').trim()).map((i) => ({ name: String(i.name).trim().slice(0, 150), qty: Math.max(1, parseInt(i.qty, 10) || 1), ref: String(i.ref || '').trim() })) })).filter((g) => g.items.length);
  const refs = [...new Set(b.setContents.flatMap((g) => g.items.map((i) => i.ref)).filter((r) => r && !URLISH.test(r)))];
  const found = refs.length ? await M.Product.find({ $or: [{ sku: { $in: refs } }, { slug: { $in: refs } }] }, 'sku slug images') : [];
  for (const g of b.setContents) for (const i of g.items) {
    if (URLISH.test(i.ref)) { i.image = i.ref; continue; }
    const p = found.find((x) => x.sku === i.ref || x.slug === i.ref);
    if (p) { i.image = p.images[0]; i.slug = p.slug; }
  }
  return b;
};
const productPrep = (b) => {
  if (Number(b.price) > Number(b.mrp)) throw err(400, 'Selling price cannot be higher than the original price (MRP)');
  if (Array.isArray(b.variants) && b.variants.length) b.stock = b.variants.reduce((s, v) => s + (Number(v.stock) || 0), 0);
  return b;
};
app.get('/api/products', w(async (req, res) => {
  const { q, category, brand, minPrice, maxPrice, rating, inStock, discount, tag, sort, ids } = req.query;
  const isAdmin = req.query.all && req.user && req.user.role === 'admin';
  const f = isAdmin ? {} : { active: true }; const and = [];
  if (ids) f._id = { $in: String(ids).split(',') };
  if (category) {
    const c = await M.Category.findOne({ slug: category }); const kids = c ? await M.Category.find({ parent: c._id }) : [];
    f.category = { $in: c ? [c._id, ...kids.map((k) => k._id)] : [] };
  }
  if (brand) { const bs = await M.Brand.find({ slug: { $in: String(brand).split(',') } }); f.brand = { $in: bs.map((b) => b._id) }; }
  if (minPrice || maxPrice) f.price = { ...(minPrice && { $gte: Number(minPrice) }), ...(maxPrice && { $lte: Number(maxPrice) }) };
  if (rating) f.rating = { $gte: Number(rating) };
  if (inStock === '1') f.stock = { $gt: 0 };
  if (tag) f.tags = tag;
  if (discount) and.push({ $expr: { $and: [{ $gt: ['$mrp', 0] }, { $gte: [{ $multiply: [{ $divide: [{ $subtract: ['$mrp', '$price'] }, '$mrp'] }, 100] }, Number(discount)] }] } });
  if (q) {
    const rx = new RegExp(esc(q.trim()), 'i');
    const [bs, cs] = await Promise.all([M.Brand.find({ name: rx }, '_id'), M.Category.find({ name: rx }, '_id')]);
    and.push({ $or: [{ name: rx }, { description: rx }, { tags: rx }, { sku: rx }, { brand: { $in: bs.map((b) => b._id) } }, { category: { $in: cs.map((c) => c._id) } }] });
  }
  if (and.length) f.$and = and;
  const sorts = { price_asc: { price: 1 }, price_desc: { price: -1 }, popular: { sold: -1, rating: -1 }, newest: { createdAt: -1 }, rating: { rating: -1 } };
  const limit = Math.min(Number(req.query.limit) || 12, 200), page = Math.max(Number(req.query.page) || 1, 1);
  const [items, total] = await Promise.all([withBrandCat(M.Product.find(f).sort(sorts[sort] || { createdAt: -1 }).skip((page - 1) * limit).limit(limit)), M.Product.countDocuments(f)]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
}));
app.get('/api/products/:slug', w(async (req, res) => {
  const key = req.params.slug; const cond = /^[a-f\d]{24}$/i.test(key) ? { $or: [{ _id: key }, { slug: key }] } : { slug: key };
  const product = await withBrandCat(M.Product.findOne({ ...cond, active: true })); if (!product) throw err(404, 'Product not found');
  const [related, reviews] = await Promise.all([
    withBrandCat(M.Product.find({ category: product.category && product.category._id, _id: { $ne: product._id }, active: true }).limit(8)),
    M.Review.find({ product: product._id, approved: true }).sort({ createdAt: -1 }).limit(50),
  ]);
  res.json({ product, related, reviews });
}));
app.post('/api/products/:id/reviews', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }), w(async (req, res) => {
  const nm = String(req.body.name || '').trim(); if (nm.length < 2) throw err(400, 'Enter your name');
  if (!req.body.comment || String(req.body.comment).trim().length < 5) throw err(400, 'Write a short review (at least 5 characters)');
  const { rating, comment } = req.body; if (!(rating >= 1 && rating <= 5)) throw err(400, 'Choose a rating from 1 to 5');
  await M.Review.create({ product: req.params.id, name: nm.slice(0, 60), rating, comment });
  res.status(201).json({ message: 'Thanks! Your review will appear after moderation.' });
}));
const recalc = async (r) => {
  const [a] = await M.Review.aggregate([{ $match: { product: r.product, approved: true } }, { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } }]);
  await M.Product.findByIdAndUpdate(r.product, { rating: a ? Math.round(a.avg * 10) / 10 : 0, numReviews: a ? a.n : 0 });
};
crud('reviews', M.Review, { flag: 'approved', sort: { createdAt: -1 }, pop: [{ path: 'product', select: 'name slug' }], after: recalc });
// product crud writes only (reads handled above)
(() => {
  const r = express.Router();
  r.post('/', adm, w(async (req, res) => { const b = await resolveSet(productPrep({ ...req.body })); delete b._id; res.status(201).json(await M.Product.create(b)); }));
  r.put('/:id', adm, w(async (req, res) => { const b = await resolveSet(productPrep({ ...req.body })); delete b._id; ['brand', 'category'].forEach((k) => { if (b[k] === '') b[k] = null; }); const d = await M.Product.findByIdAndUpdate(req.params.id, b, { new: true, runValidators: true }); if (!d) throw err(404, 'Not found'); res.json(d); }));
  r.delete('/:id', adm, w(async (req, res) => { await M.Product.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));
  app.use('/api/products', r);
})();

// ---------- other content ----------
const now = () => new Date();
crud('banners', M.Banner, { pub: () => ({ $and: [{ $or: [{ startDate: null }, { startDate: { $lte: now() } }] }, { $or: [{ endDate: null }, { endDate: { $gte: now() } }] }] }) });
crud('videos', M.Video, {
  pop: { path: 'product', select: 'name slug images price mrp' },
  prep: (b) => {
    const u = String(b.videoUrl || '');
    if (/instagram\.com\/share\//i.test(u)) throw err(400, 'That is an Instagram share link. Open the reel in a browser and copy the address bar link (instagram.com/reel/XXXXX/) instead.');
    if (/instagram\.com/i.test(u) && !/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/[\w-]+/i.test(u)) throw err(400, 'Paste the link of a specific reel or post, like https://www.instagram.com/reel/XXXXX/');
    return b;
  },
});
crud('collections', M.Collection, { pop: { path: 'products', match: { active: true }, populate: { path: 'brand', select: 'name' } } });
crud('combos', M.Combo, {
  pop: { path: 'slots.options', select: 'name slug images price mrp stock variants active' },
  prep: (b) => {
    if (!Array.isArray(b.slots) || !b.slots.length) throw err(400, 'Add at least one slot');
    b.slots = b.slots.map((s) => ({ label: s.label, options: (s.options || []).map((o) => (o && o._id) || o), defaultProduct: s.defaultProduct || undefined }));
    if (b.slots.some((s) => !s.label || !s.options.length)) throw err(400, 'Every slot needs a name and at least one product');
    if (b.slots.some((s) => s.defaultProduct && !s.options.map(String).includes(String(s.defaultProduct)))) throw err(400, 'The default item must be one of the products selected for that slot');
    if (b.discountType === 'percent' && Number(b.discountValue) > 90) throw err(400, 'Percent discount cannot exceed 90');
    return b;
  },
});
crud('coupons', M.Coupon, { sort: { createdAt: -1 } });

app.get('/api/search', w(async (req, res) => {
  const q = String(req.query.q || '').trim(); if (q.length < 2) return res.json({ products: [], categories: [], brands: [] });
  const rx = new RegExp(esc(q), 'i');
  const [products, categories, brands] = await Promise.all([
    M.Product.find({ active: true, $or: [{ name: rx }, { description: rx }, { tags: rx }] }, 'name slug images price mrp').limit(6),
    M.Category.find({ active: true, name: rx }, 'name slug').limit(3), M.Brand.find({ active: true, name: rx }, 'name slug').limit(3),
  ]);
  res.json({ products, categories, brands });
}));

app.get('/api/settings', w(async (req, res) => {
  const s = (await getSettings()).toObject(); s.onlinePayments = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET); res.json(s);
}));
app.put('/api/settings', adm, w(async (req, res) => { const b = { ...req.body }; delete b._id; delete b.key; res.json(await M.Setting.findOneAndUpdate({ key: 'main' }, b, { new: true, upsert: true, runValidators: true })); }));

app.get('/api/home', w(async (req, res) => {
  const P = (f, s, n = 8) => withBrandCat(M.Product.find({ active: true, ...f }).sort(s).limit(n));
  const [banners, brands, bestsellers, newArrivals, trending, featured, topRated, offerPool, videos, collections, reviews] = await Promise.all([
    M.Banner.find({ active: true, $and: [{ $or: [{ startDate: null }, { startDate: { $lte: now() } }] }, { $or: [{ endDate: null }, { endDate: { $gte: now() } }] }] }).sort({ order: 1 }),
    M.Brand.find({ active: true }).sort({ order: 1 }),
    P({ tags: 'bestseller' }, { sold: -1 }), P({}, { createdAt: -1 }), P({ tags: 'trending' }, { sold: -1 }), P({ featured: true }, { createdAt: -1 }),
    P({ numReviews: { $gt: 0 } }, { rating: -1 }), P({ $expr: { $gt: ['$mrp', '$price'] } }, { createdAt: -1 }, 60),
    M.Video.find({ active: true }).sort({ order: 1 }).populate('product', 'name slug images price mrp'),
    M.Collection.find({ active: true }).sort({ order: 1 }).populate({ path: 'products', match: { active: true }, populate: { path: 'brand', select: 'name' } }),
    M.Review.find({ approved: true }).sort({ createdAt: -1 }).limit(6).populate('product', 'name slug'),
  ]);
  const offers = offerPool.sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp).slice(0, 8);
  res.json({ banners, brands, bestsellers, newArrivals, trending, featured, topRated, offers, videos: videos.filter((v) => v.product), collections, reviews });
}));

// ---------- upload (Cloudinary if configured, else local disk) ----------
const useCloud = !!process.env.CLOUDINARY_URL;
const cloud = useCloud ? require('cloudinary').v2 : null;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 60 * 1024 * 1024 }, fileFilter: (req, f, cb) => cb(/^(image|video)\//.test(f.mimetype) ? null : err(400, 'Only images and videos are allowed'), true) });
app.post('/api/upload', adm, upload.array('files', 10), w(async (req, res) => {
  const urls = [];
  for (const f of req.files || []) {
    if (useCloud) urls.push(await new Promise((ok, no) => cloud.uploader.upload_stream({ resource_type: 'auto', folder: 'shop' }, (e, r) => (e ? no(e) : ok(r.secure_url))).end(f.buffer)));
    else { const name = Date.now() + '-' + crypto.randomBytes(4).toString('hex') + path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g, ''); fs.writeFileSync(path.join(UP, name), f.buffer); urls.push('/uploads/' + name); }
  }
  res.json({ urls });
}));

// ---------- checkout & orders ----------
async function quote(items, code, method) {
  if (!Array.isArray(items) || !items.length) throw err(400, 'Your cart is empty');
  const s = await getSettings();
  const combos = await M.Combo.find({ _id: { $in: items.filter((i) => i.combo).map((i) => i.combo) }, active: true });
  const prods = await M.Product.find({ _id: { $in: items.flatMap((i) => (i.combo ? i.picks || [] : [i.product])) }, active: true });
  const comboLine = (i) => {
    const c = combos.find((x) => String(x._id) === String(i.combo)); if (!c) throw err(400, 'A combo in your cart is no longer available');
    const qty = Math.max(1, parseInt(i.qty, 10) || 1); const ids = i.picks || [];
    if (ids.length !== c.slots.length) throw err(400, `Choose a product for every item in ${c.title}`);
    let sum = 0, mrp = 0;
    const picks = ids.map((pid, k) => {
      if (!c.slots[k].options.some((o) => String(o) === String(pid))) throw err(400, `Invalid choice in ${c.title}`);
      const p = prods.find((x) => String(x._id) === String(pid)); if (!p || p.variants.length) throw err(400, `An item in ${c.title} is unavailable`);
      if (p.stock < qty) throw err(400, `${p.name} is out of stock`);
      sum += p.price; mrp += Math.max(p.mrp, p.price); return { product: p._id, name: p.name };
    });
    const off = c.discountType === 'percent' ? Math.round(sum * c.discountValue) / 100 : c.discountValue;
    return { combo: c._id, picks, name: c.title, image: c.image, variantLabel: picks.map((x) => x.name).join(' + '), price: Math.max(0, Math.round((sum - Math.min(off, sum)) * 100) / 100), mrp, qty };
  };
  const lines = items.map((i) => {
    if (i.combo) return comboLine(i);
    const p = prods.find((x) => String(x._id) === String(i.product)); if (!p) throw err(400, 'An item in your cart is no longer available');
    const qty = Math.max(1, parseInt(i.qty, 10) || 1); let v = null;
    if (p.variants.length) { v = p.variants.id(i.variant); if (!v) throw err(400, `Choose an option for ${p.name}`); }
    const stock = v ? v.stock : p.stock; if (stock < qty) throw err(400, stock ? `Only ${stock} of ${p.name} left in stock` : `${p.name} is out of stock`);
    return { product: p._id, variant: v ? v._id : undefined, variantLabel: v ? v.label : undefined, name: p.name, image: p.images[0], price: (v && v.price) || p.price, mrp: p.mrp, qty };
  });
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0); const mrpTotal = lines.reduce((a, l) => a + Math.max(l.mrp, l.price) * l.qty, 0);
  let discount = 0, couponDoc = null;
  if (code) {
    couponDoc = await M.Coupon.findOne({ code: String(code).toUpperCase().trim(), active: true });
    if (!couponDoc) throw err(400, 'This coupon code is not valid');
    if (couponDoc.expiry && couponDoc.expiry < new Date()) throw err(400, 'This coupon has expired');
    if (couponDoc.usageLimit && couponDoc.used >= couponDoc.usageLimit) throw err(400, 'This coupon has reached its usage limit');
    if (subtotal < couponDoc.minOrder) throw err(400, `Add items worth ₹${couponDoc.minOrder} to use this coupon`);
    discount = couponDoc.type === 'percent' ? Math.round(subtotal * couponDoc.value) / 100 : couponDoc.value; discount = Math.min(Math.round(discount * 100) / 100, subtotal);
  }
  const after = subtotal - discount;
  const shipping = method === 'express' ? s.expressFee : after >= s.freeShippingMin ? 0 : s.shippingFee;
  return { lines, subtotal, mrpTotal, discount, shipping, total: Math.round((after + shipping) * 100) / 100, coupon: couponDoc ? couponDoc.code : '', couponDoc, settings: s };
}
const adjust = (i, sign) => (i.picks && i.picks.length ? Promise.all(i.picks.map((p) => M.Product.updateOne({ _id: p.product }, { $inc: { stock: -sign * i.qty, sold: sign * i.qty } }))) : adjustOne(i, sign));
const adjustOne = (i, sign) => M.Product.updateOne({ _id: i.product, ...(i.variant ? { 'variants._id': i.variant } : {}) }, { $inc: { stock: -sign * i.qty, sold: sign * i.qty, ...(i.variant ? { 'variants.$.stock': -sign * i.qty } : {}) } });
const hold = async (o) => { for (const i of o.items) await adjust(i, 1); o.stockHeld = true; if (o.coupon) await M.Coupon.updateOne({ code: o.coupon }, { $inc: { used: 1 } }); };
const strip = (q) => { const { couponDoc, settings, ...r } = q; return r; };

app.post('/api/orders/quote', w(async (req, res) => res.json(strip(await quote(req.body.items, req.body.coupon, req.body.shippingMethod)))));
app.post('/api/orders', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }), w(async (req, res) => {
  const { items, coupon, shippingMethod, address, email, paymentMethod } = req.body; const a = address || {};
  if (!a.name || a.name.trim().length < 2) throw err(400, 'Enter the recipient name');
  if (!/^[6-9]\d{9}$/.test(a.phone || '')) throw err(400, 'Enter a valid 10-digit mobile number');
  if (!isEmail(email)) throw err(400, 'Enter a valid email address');
  if (!a.line1 || !a.city || !a.state) throw err(400, 'Complete the delivery address');
  if (!/^\d{6}$/.test(a.pincode || '')) throw err(400, 'Enter a valid 6-digit pincode');
  if (!['cod', 'online'].includes(paymentMethod)) throw err(400, 'Choose a payment method');
  const q = await quote(items, coupon, shippingMethod);
  if (paymentMethod === 'cod' && !q.settings.codEnabled) throw err(400, 'Cash on delivery is not available');
  const keyId = process.env.RAZORPAY_KEY_ID, keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (paymentMethod === 'online' && !(keyId && keySecret)) throw err(503, 'Online payments are not set up yet. Please choose Cash on Delivery.');
  const o = new M.Order({ user: req.user ? req.user.id : undefined, items: q.lines.map(({ mrp, ...l }) => l), address: a, email, shippingMethod: shippingMethod || 'standard', subtotal: q.subtotal, discount: q.discount, shipping: q.shipping, total: q.total, coupon: q.coupon, payment: { method: paymentMethod, status: 'pending' }, timeline: [{ status: 'pending' }] });
  let rz = null;
  if (paymentMethod === 'online') {
    const r = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(keyId + ':' + keySecret).toString('base64') }, body: JSON.stringify({ amount: Math.round(q.total * 100), currency: 'INR', receipt: String(o._id) }) });
    const d = await r.json(); if (!r.ok) throw err(502, (d.error && d.error.description) || 'Payment gateway error');
    o.payment.razorpayOrderId = d.id; rz = { id: d.id, amount: d.amount, key: keyId };
  } else await hold(o);
  await o.save(); res.status(201).json({ order: o, rz });
}));
app.post('/api/orders/:id/verify', w(async (req, res) => {
  const o = await M.Order.findById(req.params.id); if (!o) throw err(404, 'Order not found');
  const { razorpay_payment_id: pid, razorpay_signature: sig } = req.body;
  const exp = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '').update(o.payment.razorpayOrderId + '|' + pid).digest('hex');
  const ok = sig && sig.length === exp.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp));
  if (!ok) { o.payment.status = 'failed'; await o.save(); throw err(400, 'Payment verification failed'); }
  if (o.payment.status !== 'paid') { o.payment.status = 'paid'; o.payment.paymentId = pid; o.status = 'confirmed'; o.timeline.push({ status: 'confirmed' }); await hold(o); await o.save(); }
  res.json(o);
}));
app.use('/api/orders/track', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 }));
app.post('/api/orders/track', w(async (req, res) => {
  const code = String(req.body.code || '').replace(/[^a-f0-9]/gi, '').toLowerCase().slice(-24); const phone = String(req.body.phone || '').trim();
  if (code.length < 8 || !/^\d{10}$/.test(phone)) throw err(400, 'Enter your order number and 10-digit mobile number');
  const [o] = await M.Order.aggregate([{ $match: { 'address.phone': phone, $expr: { $eq: [{ $substrCP: [{ $toString: '$_id' }, 24 - code.length, code.length] }, code] } } }, { $project: { _id: 1 } }]);
  if (!o) throw err(404, 'No order found with these details');
  res.json({ id: o._id });
}));
app.get('/api/orders/mine', need, w(async (req, res) => res.json(await M.Order.find({ user: req.user.id }).sort({ createdAt: -1 }))));
app.get('/api/orders/:id', w(async (req, res) => {
  const o = await M.Order.findById(req.params.id); const isAdmin = req.user && req.user.role === 'admin';
  if (!o || !(isAdmin || (req.query.phone && o.address && o.address.phone === String(req.query.phone)))) throw err(404, 'Order not found'); res.json(o);
}));

// ---------- admin ----------
app.get('/api/admin/stats', adm, w(async (req, res) => {
  const paid = { status: { $ne: 'cancelled' }, $or: [{ 'payment.method': 'cod' }, { 'payment.status': 'paid' }] };
  const [products, categories, brands, orders, customers, pending, sales, low] = await Promise.all([
    M.Product.countDocuments(), M.Category.countDocuments(), M.Brand.countDocuments(), M.Order.countDocuments(), M.Order.distinct('address.phone').then((a) => a.length),
    M.Order.countDocuments({ status: 'pending' }), M.Order.aggregate([{ $match: paid }, { $group: { _id: null, t: { $sum: '$total' } } }]),
    M.Product.find({ stock: { $lte: 5 } }, 'name stock sku').sort({ stock: 1 }).limit(10),
  ]);
  res.json({ products, categories, brands, orders, customers, pending, sales: sales[0] ? sales[0].t : 0, lowStock: low });
}));
app.get('/api/admin/orders', adm, w(async (req, res) => res.json(await M.Order.find(req.query.user ? { user: req.query.user } : {}).sort({ createdAt: -1 }).limit(300).populate('user', 'name email phone'))));
app.put('/api/admin/orders/:id', adm, w(async (req, res) => {
  const o = await M.Order.findById(req.params.id); if (!o) throw err(404, 'Order not found'); const { status, tracking, paymentStatus } = req.body;
  if (tracking !== undefined) o.tracking = tracking; if (paymentStatus) o.payment.status = paymentStatus;
  if (status && status !== o.status) {
    if (['cancelled', 'returned'].includes(status) && o.stockHeld) { for (const i of o.items) await adjust(i, -1); o.stockHeld = false; }
    o.status = status; o.timeline.push({ status });
    if (status === 'delivered' && o.payment.method === 'cod') o.payment.status = 'paid';
  }
  await o.save(); res.json(o);
}));
app.get('/api/admin/buyers', adm, w(async (req, res) => {
  const rows = await M.Order.aggregate([{ $group: { _id: '$address.phone', name: { $last: '$address.name' }, email: { $last: '$email' }, orders: { $sum: 1 }, spent: { $sum: '$total' }, last: { $max: '$createdAt' } } }, { $sort: { last: -1 } }]);
  res.json(rows.map((r) => ({ _id: r._id, name: r.name, email: r.email, phone: r._id, orders: r.orders, spent: r.spent, createdAt: r.last })));
}));
app.get('/api/admin/customers', adm, w(async (req, res) => {
  const users = await M.User.find({ role: 'customer' }, '-password -resetToken').sort({ createdAt: -1 }).lean();
  const agg = await M.Order.aggregate([{ $group: { _id: '$user', n: { $sum: 1 }, spent: { $sum: '$total' } } }]);
  users.forEach((u) => { const a = agg.find((x) => String(x._id) === String(u._id)); u.orders = a ? a.n : 0; u.spent = a ? a.spent : 0; }); res.json(users);
}));
app.put('/api/admin/customers/:id', adm, w(async (req, res) => res.json(await M.User.findByIdAndUpdate(req.params.id, { blocked: !!req.body.blocked }, { new: true, select: '-password' }))));


// ---------- bulk import (CSV rows sent from admin) ----------
const list = (x) => String(x || '').split(/[|\n]/).map((v) => v.trim()).filter(Boolean);
app.post('/api/admin/import', adm, w(async (req, res) => {
  const rows = Array.isArray(req.body.rows) ? req.body.rows.slice(0, 500) : []; const bc = {}, cc = {};
  const brand = async (n) => { if (!n) return null; const k = n.toLowerCase(); return bc[k] || (bc[k] = (await M.Brand.findOne({ slug: M.slugify(n) })) || (await M.Brand.create({ name: n }))); };
  const cat = async (n, parent) => {
    if (!n) return parent || null; const k = n.toLowerCase() + '|' + (parent ? parent._id : ''); if (cc[k]) return cc[k];
    let c = await M.Category.findOne({ name: new RegExp('^' + esc(n) + '$', 'i'), parent: parent ? parent._id : null });
    if (!c) { try { c = await M.Category.create({ name: n, parent: parent ? parent._id : null }); } catch (e) { c = await M.Category.create({ name: n, slug: M.slugify(n) + '-' + Date.now().toString(36), parent: parent ? parent._id : null }); } }
    return (cc[k] = c);
  };
  let created = 0, updated = 0; const errors = [];
  for (const [i, r] of rows.entries()) {
    try {
      const price = Number(r.price), mrp = Number(r.mrp) || price;
      if (!r.name || !(price > 0)) throw new Error('name and a price above 0 are required');
      if (price > mrp) throw new Error('price is higher than mrp');
      const parent = r.parentCategory ? await cat(r.parentCategory) : null; const c = r.category ? await cat(r.category, parent) : parent; const b = await brand(r.brand);
      const doc = { name: r.name, sku: r.sku, brand: b ? b._id : null, category: c ? c._id : null, description: r.description, mrp, price, stock: Number(r.stock) || 0, tags: list(r.tags), featured: /^(1|true|yes)$/i.test(r.featured || ''), videoUrl: r.videoUrl || undefined };
      if (list(r.images).length) doc.images = list(r.images);
      const ex = r.sku ? await M.Product.findOne({ sku: r.sku }) : await M.Product.findOne({ slug: M.slugify(r.name) });
      if (ex) { Object.assign(ex, doc); await ex.save(); updated++; } else { await M.Product.create(doc); created++; }
    } catch (e) { errors.push(`Row ${i + 2} (${r.name || 'no name'}): ${e.message}`); }
  }
  res.json({ created, updated, errors });
}));

// ---------- SEO ----------
app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${process.env.SITE_URL || ''}/sitemap.xml\n`));
app.get('/sitemap.xml', w(async (req, res) => {
  const site = process.env.SITE_URL || ''; const [p, c, b] = await Promise.all([M.Product.find({ active: true }, 'slug updatedAt'), M.Category.find({ active: true }, 'slug'), M.Brand.find({ active: true }, 'slug')]);
  const u = [['/', null], ['/shop', null], ...c.map((x) => ['/category/' + x.slug]), ...b.map((x) => ['/brand/' + x.slug]), ...p.map((x) => ['/product/' + x.slug, x.updatedAt])];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.map(([l, d]) => `<url><loc>${site}${l}</loc>${d ? `<lastmod>${new Date(d).toISOString()}</lastmod>` : ''}</url>`).join('')}</urlset>`);
}));
app.get('/api/health', (req, res) => res.json({ ok: true }));

// serve built client if present (single-host deployment)
const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get(/^\/(?!api|uploads).*/, (req, res) => res.sendFile(path.join(dist, 'index.html'))); }

app.use((e, req, res, next) => {
  if (e.name === 'ValidationError') return res.status(400).json({ message: Object.values(e.errors).map((x) => x.message).join(', ') });
  if (e.code === 11000) return res.status(409).json({ message: 'That name/code already exists' });
  if (e.name === 'CastError') return res.status(400).json({ message: 'Invalid value for ' + e.path });
  if (!e.status) console.error(e);
  res.status(e.status || 500).json({ message: e.status ? e.message : 'Something went wrong. Please try again.' });
});

mongoose.connect(process.env.MONGO_URI).then(() => {
  const port = process.env.PORT || 5000; 
app.get("/", (req, res) => { res.send("E-commerce API is Running Successfully!"); });

app.listen(port, () => console.log('API running on :' + port));
}).catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
