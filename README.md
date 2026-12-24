# drifty-customer — Customer Storefront

> **drifty — Thrift Different.** Public-facing Gen Z thrift & vintage fashion e-commerce storefront, completely isolated from internal admin operations.

---

## What Is This Project?

`drifty-customer` is the **customer-facing Next.js 16 web application** for Drifty. It powers product discovery, thrift-specific product details, wishlist/cart, atomic one-of-one checkout, Razorpay & COD payments, order tracking, customer accounts, and Drifty's signature discovery tools.

## Why Does It Exist?

Most generic e-commerce templates assume unlimited SKU stock and ignore pre-owned clothing realities. `drifty-customer` solves three specific thrift problems:

1. **Preventing double-sales of 1-of-1 items** — Atomic MongoDB conditional reservations lock unique pieces during checkout and release abandoned holds automatically.
2. **Eliminating sizing & defect guesswork** — Flat-lay measurements (cm/inches), condition grades, and dedicated flaw close-ups sit directly on every product page.
3. **Keeping the public surface clean** — Zero `/admin` routes, zero `/api/admin/*` endpoints, zero dummy products/photos, and zero internal dashboard links are shipped to shoppers.

## Who Is It For?

- **Shoppers in India** hunting curated vintage, Y2K, streetwear, and everyday pre-owned fashion in INR (₹) via UPI, cards, net banking, or Cash on Delivery.
- **Sellers** submitting pre-owned clothes to Drifty's curation team via **Sell to Drifty** (`/sell-to-drifty`).

---

## Key Features

### Navigation & Storefront UI
- **Split editorial fashion hero** driven live by MongoDB CMS — shows your uploaded hero banner photo, or a clean 2×2 department grid (`Women`, `Men`, `Vintage`, `Under ₹499`) with custom inline SVG illustrations when no photo is set yet.
- **Dismissible top announcement bar** (`X` button persisted per session via `sessionStorage`) synced live via `/api/content/announcements`.
- **Department Mega-Menu** (`Men`, `Women`, `Unisex`) on desktop hover/focus + expandable mobile drawer accordions showing real MongoDB category counts (including `0`-count standard categories before stock is added), **Shop by Vibe**, and **Shop by Budget**.
- **Matching skeleton loaders** (`loading.jsx` and `/shop/loading.jsx`) mirroring the live hero and catalog layouts.

### Product Discovery & Thrift-Specific PDP
- Dynamic catalog pages: `/shop`, `/men`, `/women`, `/unisex`, `/new-arrivals`, `/vintage`, `/collections`, `/collections/[slug]`, `/category/[slug]`, and `/search` with URL-synced filters, sort options, grid/list toggle, quick view, and live autocomplete search.
- Product detail page (`/product/[slug]`): image zoom & fullscreen lightbox, defect close-up gallery, cm/in measurement toggle, honest 1-of-1 banner, pincode serviceability check, price-drop alerts, and similar-product recommendations when sold out.

### Cart, Atomic Checkout & Payments
- Persistent guest cart & wishlist (Zustand) with full `/cart` page, coupon validation, save-for-later, and free-shipping progress bar.
- Authoritative **server-side pricing in integer paise** (`src/services/pricing.service.js`).
- **Atomic 1-of-1 inventory reservations** (`src/services/inventory.service.js`) protecting concurrent checkouts.
- **Razorpay** server-side order creation, HMAC signature verification, and idempotent webhooks (`/api/payments/webhook`), plus **Cash on Delivery** and **Store Credit** support.
- Expired reservation cleanup runs automatically during checkout quote/create **and** via `/api/cron/cleanup` (`"0 0 * * *"` daily in `vercel.json` for Vercel Hobby compatibility).

### Customer Account, Auth & Drifty Lab
- Auth.js v5 (Credentials + optional Google OAuth), bcryptjs hashing, lockout protection, expiring email verification & password reset tokens.
- `/account`: Overview + **Drifty Wrapped**, orders, saved addresses, **Drifty Points** & store credit ledger, notifications, and support tickets.
- **Drifty Lab:** `/drops`, `/fit-finder`, `/roulette`, `/steals`, `/archive`, `/bundles`, `/mystery-box`, and `/sell-to-drifty`.
- SEO (`robots.txt`, `sitemap.xml`, Product JSON-LD), PWA (`manifest.webmanifest`, `offline.html`), and Neo-Brutalist transactional HTML emails (`src/emails/templates.js`).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, **JavaScript/JSX only**)
- **UI & State:** React 19, Tailwind CSS v4, Motion, Lucide React, Sonner, Zustand, TanStack Query, React Hook Form, Zod
- **Data & Auth:** MongoDB Atlas + Mongoose, Auth.js v5
- **Services:** Razorpay, Shiprocket (manual fallback when unset), Cloudinary, Nodemailer
- **Testing:** Vitest (unit & 1-of-1 concurrency tests), Playwright (E2E)

---

## Local Development

```bash
cp .env.example .env
npm install
npm run dev      # http://localhost:3000
```

> **Note on Seed Data:** The storefront renders zero dummy products or fake stock photos by default. Add your own categories, products, drops, and CMS content from `admin-panel`. If you want optional demo data in development, run `npm run seed`.

### Scripts

```bash
npm run dev        # Start dev server on :3000
npm run build      # Production build
npm test           # Run Vitest unit & concurrency tests
npm run test:e2e   # Run Playwright E2E tests
npm run lint       # Run ESLint
```

---

## Environment Variables & Deployment (Vercel)

| Variable | Purpose | Behavior When Unset |
|---|---|---|
| `MONGODB_URI`, `MONGODB_DB_NAME` | Shared MongoDB Atlas connection | Shows setup notice cleanly |
| `AUTH_SECRET` | Auth.js JWT signing key | Must be set in production |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Optional Google sign-in | Credentials login stays active |
| `CLOUDINARY_*` | Media signed upload support | Upload signature returns `503` |
| `RAZORPAY_*`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Online payments & webhook verification | Orders held in `pending_payment` simulation |
| `SHIPROCKET_*` | Courier serviceability & dispatch | Uses clearly labeled manual shipping mode |
| `SMTP_*`, `EMAIL_FROM` | Transactional emails (Nodemailer) | Logs email payload to server console |
| `CRON_SECRET` | Protects `/api/cron/cleanup` | Returns `500` if called without secret |

### Cron Note (Vercel Hobby Plan)
`vercel.json` schedules `/api/cron/cleanup` once daily (`"0 0 * * *"`), which complies with Vercel Hobby limits. Expired checkout reservations are also cleaned up automatically on every checkout request. For 5-minute scheduled drop activation emails without upgrading to Pro, call `POST /api/cron/cleanup` from an external free cron service with `Authorization: Bearer <CRON_SECRET>`.
