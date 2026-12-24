# Premium E-commerce (MERN) — React + Vite + Tailwind · Express · MongoDB

Original storefront + admin dashboard inspired by the layout and shopping experience of a premium Indian home-and-kitchen retailer. No code, logos or assets were copied.

## What's included
- **Storefront:** announcement bar, sticky header, live search (suggestions, recent & popular), category mega-menu, hero slider, shop-by-category, product sections (best sellers, new, trending, featured, offers, top rated, recently viewed), vertical **video shopping reels** (lazy-load, play only when visible, sound on tap, fullscreen viewer), **brand marquee** (pause on hover, links to brand pages), combo collections, shop-by-need, about/gallery/Google Map, reviews, footer, floating WhatsApp.
- **Shopping:** listing with filters (category, price, brand, rating, stock, discount, type), sort, pagination, mobile filter drawer; product page (gallery + zoom, variants, quantity, specs, reviews, related, frequently-bought-together, sticky mobile buy bar, JSON-LD product + breadcrumb); wishlist; cart and checkout with **server-side price/stock/coupon calculation**; COD + Razorpay (UPI / cards / net banking) with signature verification.
- **Accounts:** register, login (JWT), forgot/reset password, profile, saved addresses, order history, tracking, wishlist, recently viewed.
- **Admin (`/admin`):** dashboard, products (multi-image, video, variants, specs, tags), categories (nested), brands + logos + order, banners (scheduling), videos, collections (combo / need), orders (status, payment status, tracking, cancel restores stock), customers (disable), coupons, review moderation, website settings (logo, contact, social, WhatsApp, shipping, COD, policies, about, map, stats).
- **SEO/perf:** code-split routes, lazy images/videos, dynamic titles/meta/OG/canonical, `/sitemap.xml`, `/robots.txt`.

## Run locally
Requirements: Node 18+, a MongoDB Atlas (or local) database.

```bash
# 1. API
cd server
cp .env.example .env        # fill MONGO_URI and JWT_SECRET (and admin email/password)
npm install
npm run seed                # creates admin user + SAMPLE demo catalogue (delete/replace from admin)
npm run dev                 # http://localhost:5000

# 2. Storefront (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```
Log in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`, then open **/admin**.
Sample coupon from the seed: `WELCOME10` (10% off above ₹500).

### First things to do in admin
1. **Settings:** store name, logo, phone, WhatsApp (digits with country code), address, Google Maps embed URL, policies.
2. **Brands:** upload the **real brand logos** (the seed creates brands without logos — the site shows names until you upload them).
3. **Products / Categories / Banners:** replace the demo data (demo images are generated placeholders).
4. **Videos:** upload 9:16 product videos + thumbnail and pick the product. The video section appears once at least one is active.

## Payments (Razorpay)
Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to `server/.env` (use test keys first). Online payment shows at checkout automatically. Card/UPI details are handled entirely by Razorpay — nothing sensitive is stored. For production also add a Razorpay webhook (`payment.captured`) so orders are confirmed if a customer closes the tab after paying.

## Media storage
Local `server/uploads` works for development. On Render/Railway the disk is wiped on redeploy, so set `CLOUDINARY_URL` (from your Cloudinary dashboard) — uploads then go to Cloudinary automatically.

## Deploy
- **Database:** MongoDB Atlas → allow the API host's IP (or 0.0.0.0/0), copy the connection string.
- **API (Render / Railway):** root dir `server`, build `npm install`, start `npm start`. Env: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your storefront URL, comma-separate several), `SITE_URL`, Razorpay keys, `CLOUDINARY_URL`. Run `npm run seed` once (Render shell / locally against the Atlas URI).
- **Storefront (Netlify / Vercel):** root dir `client`, build `npm run build`, publish `dist`. Env: `VITE_API_URL=https://YOUR-API.onrender.com/api`. Add an SPA fallback: Netlify `client/public/_redirects` containing `/* /index.html 200`; Vercel needs a rewrite of all paths to `/index.html`.
- **Single-host option:** run `npm run build` in `client`, then start the server — it serves `client/dist` itself.
- **Sitemap:** the API serves `/sitemap.xml` and `/robots.txt`; if the storefront is on another domain, proxy them or submit the API sitemap URL in Google Search Console.

## Known limitations / next steps
- Password-reset links are printed to the server console; plug in an email provider (Resend/Nodemailer) in `server/index.js` (`/api/auth/forgot`). Order-confirmation emails are not sent.
- Cart is stored in the browser (not in the database); orders, wishlist and addresses are in MongoDB.
- Pure client-side rendering: product pages have dynamic meta/JSON-LD, but for best SEO add prerendering/SSR (e.g. Next.js or a prerender service) later.
- Refunds are tracked by status only; issue the actual refund from the Razorpay dashboard.
- This was verified by building the client and smoke-testing the API routes, but not against a live MongoDB or live Razorpay — run through checkout with test keys before going live.
# Ecommerce-App
