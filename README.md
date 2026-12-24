# drifty — Thrift Different.

A complete, production-ready, full-stack **Neo-Brutalist Gen Z thrift fashion e-commerce platform** built with **Next.js 16 (App Router, JavaScript/JSX)**, **React 19**, **Tailwind CSS v4**, **MongoDB Atlas / Mongoose**, **Auth.js v5**, **Cloudinary**, **Razorpay**, **Shiprocket**, **Nodemailer**, **Zustand**, **TanStack Query**, and **Recharts**.

> UI/UX follows the **Neubrutalism + Editorial Grid** system generated using [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — documented in [`design-system/drifty/MASTER.md`](design-system/drifty/MASTER.md).

---

## Tech Stack
- **Framework:** Next.js 16 (App Router, **100% JavaScript/JSX**, no TypeScript)
- **UI & Motion:** React 19, Tailwind CSS v4, Motion (`motion/react`), Lucide React, Sonner
- **Database:** MongoDB Atlas + Mongoose ODM (all prices stored in **integer paise**)
- **Auth:** Auth.js v5 (Credentials + optional Google OAuth, bcryptjs, expiring verification/reset tokens, RBAC with 7 staff/customer roles)
- **Payments:** Razorpay (UPI/Cards/NetBanking/Wallets) + Cash on Delivery + Store Credit (server-side signature & idempotent webhook verification)
- **Shipping:** Shiprocket integration with clearly labeled manual dispatch fallback
- **Media:** Cloudinary signed uploads (never exposes API secrets)
- **Analytics:** Recharts (100% real MongoDB aggregation — zero hardcoded stats)
- **Testing:** Vitest + `mongodb-memory-server` (including 1-of-1 concurrency race tests) + Playwright E2E

---

## Project Architecture (Separated Storefront & Admin)

This repository contains **two physically separated Next.js 16 applications** sharing the same MongoDB Atlas `drifty` database:

- **Customer Storefront** (root `./`, port `3000`): Pure customer-facing e-commerce experience. **Zero admin pages, zero `/api/admin` routes, zero admin links exposed to shoppers.**
- **Admin Panel** (`./admin-panel/`, port `3001`): Standalone internal operations dashboard with its own `AUTH_SECRET`, isolated `drifty_admin.session-token` cookie, staff-only login (`/login`), Recharts analytics, live CMS, and signed Cloudinary file uploads.

## Quick Start (Local Development)

1. **Install dependencies (both apps):**
   ```bash
   npm install
   cd admin-panel && npm install && cd ..
   ```

2. **Create your initial Super Admin securely:**
   Add `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD` (min 10 chars) to `.env`, then run:
   ```bash
   npm run setup:admin
   ```

3. **Run Storefront (`:3000`) and Admin Panel (`:3001`):**
   ```bash
   # Terminal 1 — Customer Storefront
   npm run dev

   # Terminal 2 — Standalone Admin Panel
   cd admin-panel && npm run dev
   ```

---

## Key Features Implemented

### Storefront & Discovery
- Editorial Neo-Brutalist homepage with rotating announcement bar, oversized hero, marquee banner, live drops countdowns, categories, aesthetics, steals under ₹499 & ₹999, Drifty Lab, how-it-works pipeline, honest sustainability block, IG-style gallery, real reviews, FAQ & newsletter.
- Full catalog filtering synced to URL search params (`/shop`, `/men`, `/women`, `/unisex`, `/new-arrivals`, `/vintage`, `/category/[slug]`, `/collections/[slug]`, `/search`) with grid/list toggle, quick view, and autocomplete search modal.
- Thrift-specific PDP (`/product/[slug]`) with defect close-up gallery, cm/in measurement toggle, honest 1-of-1 banner, pincode serviceability check, price-drop alert subscription, and similar-product recommendations for sold-out archived items.

### Atomic Checkout & Concurrency Safety
- Persistent Zustand guest cart & wishlist + full `/cart` page with coupon validation & save-for-later.
- Authoritative **server-side pricing** in integer paise (`src/services/pricing.service.js`).
- **Atomic 1-of-1 inventory reservations** (`src/services/inventory.service.js`) prevent two shoppers from buying the same unique item simultaneously.
- Razorpay order creation, server signature verification, and **idempotent webhook handling** (`src/app/api/payments/webhook/route.js`).
- Reliable reservation expiry cleanup + scheduled drop activation via `/api/cron/cleanup` (configured in `vercel.json` every 5 minutes, protected by `CRON_SECRET`).

### Unique Drifty Lab Features
- **Drifty Fit Finder** (`/fit-finder`) — matches real flat-lay garment cm measurements.
- **Drifty Roulette** (`/roulette`) — random discovery by size, aesthetic, and budget.
- **Drifty Steals** (`/steals`) — under ₹299 / ₹499 / ₹999 rails.
- **The Drifty Archive** (`/archive`) — gallery of sold 1-of-1 pieces.
- **Outfit Bundles** (`/bundles`), **Mystery Box** (`/mystery-box`), **Drifty Wrapped** (in `/account`), **Sell to Drifty** (`/sell-to-drifty`).

### Complete Admin Dashboard (`/admin`)
- Overview KPIs & Recharts visualizations (revenue, net sales, gross profit, AOV, payment split, integration health).
- Product management, Inventory intake pipeline (`Sourced → Cleaning → Quality Check → Photography → Listed → Sold`) & movement logs, Categories, Drops, Orders + Shiprocket/Manual dispatch, Returns & Inspection→Restock + Refunds, Customers, Coupons, Sell Submissions, Expenses, CMS Content, Support Inbox, Staff RBAC, Audit Logs, Settings.

---

## Testing & Verification

```bash
npm run lint       # ESLint check
npm test           # Vitest unit + concurrency race tests (uses mongodb-memory-server)
npm run build      # Next.js 16 production build
npm run test:e2e   # Playwright end-to-end tests (with server running)
```

---

## External Integrations & Deployment (Vercel)

| Service | Env Vars | Mode When Unset |
|---|---|---|
| MongoDB Atlas | `MONGODB_URI`, `MONGODB_DB_NAME` | Shows friendly setup banner; no crash |
| Google OAuth | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Credentials login active |
| Cloudinary | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Returns 503 on signed upload |
| Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Order reserved in `pending_payment` simulation |
| Shiprocket | `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD` | Manual shipping mode clearly labeled |
| SMTP / Nodemailer | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Logs emails safely to server console |
| Bulk Marketing SMTP | `MARKETING_SMTP_*` | Blocks bulk sends on personal SMTP |

### Free-Tier vs Paid Considerations
- **Vercel Hobby / MongoDB Atlas M0 / Cloudinary Free** cover development and early launch traffic.
- **Razorpay** charges per-transaction gateway fees (~2% standard domestic; verify current rates).
- **Shiprocket** bills actual courier weight/zone shipping fees per parcel.
- For high-concurrency multi-region serverless traffic, upgrade the rate limiter (`src/lib/rate-limit.js`) to Upstash Redis.

