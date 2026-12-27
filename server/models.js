const mongoose = require('mongoose');
const { Schema, model } = mongoose;
const OID = Schema.Types.ObjectId;
const slugify = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const withSlug = (s) => s.pre('validate', function (next) { if (!this.slug && this.name) this.slug = slugify(this.name); next(); });
const T = { timestamps: true };

const Category = new Schema({
  name: { type: String, required: true, trim: true }, slug: { type: String, unique: true },
  image: String, description: String, parent: { type: OID, ref: 'Category', default: null },
  order: { type: Number, default: 0 }, active: { type: Boolean, default: true },
}, T); withSlug(Category);

const Brand = new Schema({
  name: { type: String, required: true, trim: true }, slug: { type: String, unique: true },
  logo: String, description: String, order: { type: Number, default: 0 }, active: { type: Boolean, default: true },
}, T); withSlug(Brand);

const Product = new Schema({
  name: { type: String, required: true, trim: true }, slug: { type: String, unique: true }, sku: { type: String, trim: true },
  brand: { type: OID, ref: 'Brand', default: null }, category: { type: OID, ref: 'Category', default: null },
  description: String, images: [String], videoUrl: String,
  mrp: { type: Number, required: true, min: 0 }, price: { type: Number, required: true, min: 0 },
  stock: { type: Number, default: 0, min: 0 },
  variants: [{ label: { type: String, required: true }, price: Number, stock: { type: Number, default: 0, min: 0 } }],
  specs: [{ k: String, v: String }], tags: [String],
  setContents: [{ _id: false, group: String, items: [{ _id: false, name: String, qty: { type: Number, default: 1 }, ref: String, image: String, slug: String }] }],
  highlights: [String], idealFor: [String], featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true }, rating: { type: Number, default: 0 }, numReviews: { type: Number, default: 0 },
  sold: { type: Number, default: 0 },
}, T); withSlug(Product);
Product.index({ category: 1, price: 1 }); Product.index({ brand: 1 }); Product.index({ tags: 1 }); Product.index({ name: 1 });

const Banner = new Schema({
  title: String, subtitle: String, image: { type: String, required: true }, buttonText: { type: String, default: 'Shop Now' },
  link: { type: String, default: '/shop' }, startDate: Date, endDate: Date, order: { type: Number, default: 0 }, active: { type: Boolean, default: true },
}, T);

const Video = new Schema({
  title: { type: String, required: true }, videoUrl: { type: String, required: true }, thumbnail: String,
  product: { type: OID, ref: 'Product' }, order: { type: Number, default: 0 }, active: { type: Boolean, default: true },
}, T);

const Collection = new Schema({
  title: { type: String, required: true }, description: String, image: String, type: { type: String, enum: ['combo', 'need'], default: 'need' },
  includes: [String], products: [{ type: OID, ref: 'Product' }], order: { type: Number, default: 0 }, active: { type: Boolean, default: true },
}, T);

const Review = new Schema({
  product: { type: OID, ref: 'Product', required: true, index: true }, user: { type: OID, ref: 'User' }, name: String,
  rating: { type: Number, min: 1, max: 5, required: true }, comment: { type: String, maxlength: 1000 }, approved: { type: Boolean, default: false },
}, T);

const Combo = new Schema({
  title: { type: String, required: true }, description: String, image: String,
  slots: [{ label: { type: String, required: true }, options: [{ type: OID, ref: 'Product' }], defaultProduct: { type: OID, ref: 'Product' } }],
  discountType: { type: String, enum: ['percent', 'fixed'], default: 'percent' }, discountValue: { type: Number, default: 0, min: 0 },
  order: { type: Number, default: 0 }, active: { type: Boolean, default: true },
}, T);

const Coupon = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true }, type: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
  value: { type: Number, required: true, min: 0 }, minOrder: { type: Number, default: 0 }, expiry: Date, usageLimit: { type: Number, default: 0 },
  used: { type: Number, default: 0 }, active: { type: Boolean, default: true },
}, T);

const Address = new Schema({ name: String, phone: String, line1: String, line2: String, city: String, state: String, pincode: String }, { _id: true });
const User = new Schema({
  name: { type: String, required: true, trim: true }, email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: String, password: { type: String, required: true }, role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  wishlist: [{ type: OID, ref: 'Product' }], addresses: [Address], blocked: { type: Boolean, default: false },
  resetToken: String, resetExpires: Date, failedLogins: { type: Number, default: 0 }, lockUntil: Date,
}, T);

const Order = new Schema({
  user: { type: OID, ref: 'User', index: true },
  items: [{ product: OID, variant: OID, variantLabel: String, name: String, image: String, price: Number, qty: Number, combo: OID, picks: [{ product: OID, name: String }] }],
  address: Address, email: String, shippingMethod: String,
  subtotal: Number, discount: Number, shipping: Number, total: Number, coupon: String,
  payment: { method: String, status: { type: String, default: 'pending' }, razorpayOrderId: String, paymentId: String },
  status: { type: String, default: 'pending' }, tracking: String, stockHeld: { type: Boolean, default: false },
  timeline: [{ status: String, at: { type: Date, default: Date.now } }],
}, T);

const Setting = new Schema({
  key: { type: String, default: 'main', unique: true },
  storeName: { type: String, default: 'My Store' }, logo: String, phone: String, email: String, address: String,
  whatsapp: String, whatsappMessage: { type: String, default: 'Hi! I need help with my order.' },
  social: { instagram: String, facebook: String, youtube: String },
  announcements: { type: [String], default: ['Free delivery on orders above the free-shipping minimum', '100% secure payments'] },
  popularSearches: [String], freeShippingMin: { type: Number, default: 999 }, shippingFee: { type: Number, default: 60 }, expressFee: { type: Number, default: 120 },
  codEnabled: { type: Boolean, default: true },
  tagline: String, aboutTitle: String, aboutText: String, gallery: [String], stats: [{ label: String, value: String }], mapEmbed: String,
  shippingInfo: String, returnInfo: String,
  policyShipping: String, policyPrivacy: String, policyRefund: String, policyTerms: String,
  sections: { type: Schema.Types.Mixed, default: {} },
}, T);

module.exports = {
  slugify, Category: model('Category', Category), Brand: model('Brand', Brand), Product: model('Product', Product),
  Banner: model('Banner', Banner), Video: model('Video', Video), Collection: model('Collection', Collection),
  Review: model('Review', Review), Coupon: model('Coupon', Coupon), Combo: model('Combo', Combo), User: model('User', User), Order: model('Order', Order), Setting: model('Setting', Setting),
};
