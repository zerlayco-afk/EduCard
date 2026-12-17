# EduCard: Save More. Live Better.

EduCard is an Azerbaijani lifestyle savings platform: a **2 AZN membership card** with 10–15% discounts at partner cafés, restaurants, clothing stores, gyms, cinemas and entertainment venues. Businesses join for free. Members earn **1 AZN per successful referral**.

**Stack:** Next.js 15 (App Router, server actions) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL (Supabase-compatible) via `postgres` · Zod · Leaflet + OpenStreetMap · `qrcode`. The database layer, session auth and payment adapters follow the same proven patterns as the ZERLAY codebase.

## Quick start

```bash
npm install
cp .env.example .env.local          # set DATABASE_URL, MEMBERSHIP_QR_SECRET, ADMIN_EMAILS at minimum
npm run db:migrate                  # creates the tables (supabase/migrations/*.sql)
npm run db:seed-demo                # optional: 12 clearly-labelled DEMO partners for the directory and map
npm run dev
```

Open http://localhost:3000. Register with an email listed in `ADMIN_EMAILS` to get the admin area (`/admin`), or promote an existing account: `npm run make-admin -- you@example.com`.

To try the full purchase flow without real money, set `PAYMENT_PROVIDER=sandbox` and `PAYMENT_SANDBOX_SECRET=<32 random characters>` (see [docs/PAYMENTS.md](docs/PAYMENTS.md)).

**Without a database** the public pages still render (useful for design review): partner data falls back to the demo set in `data/demo-partners.json`, always labelled “Demo listing”. Accounts, forms and payments need `DATABASE_URL`.

## What's where

| Area | Route | Code |
| --- | --- | --- |
| Homepage (hero, stats, categories, featured partners, map, how it works, referral, benefits, partner form, CTA) | `/` | `app/(site)/page.tsx`, `components/home/*` |
| Partner directory (search; category, location and discount filters) | `/partners` | `components/partners/PartnerDirectory.tsx` |
| Partner profile (discount, terms, directions, favourite) | `/partners/[slug]` | `app/(site)/partners/[slug]/page.tsx` |
| Interactive map (markers with discounts, search, filters, popups, directions, near me) | `/map`, homepage | `components/map/PartnerMap.tsx` |
| About, Referral programme, Become a partner, Contact, Privacy, Terms | `/about` `/referral` `/become-a-partner` `/contact` `/privacy` `/terms` | `app/(site)/*` |
| Buy a card (offer → inline sign-up → secure payment) | `/get-card`, `/get-card/status` | `lib/actions/checkout.ts` |
| Login / registration | `/login`, `/register` | `lib/actions/auth.ts`, `lib/server/auth.ts` |
| Customer dashboard (card, live QR, offers, favourites, referrals & rewards, settings) | `/dashboard/*` | `app/dashboard/*` |
| Partner-facing QR check | `/verify/[token]` | `lib/server/membership.ts` |
| Admin (analytics, partners & discounts, categories, applications, customers, purchases & refunds, referral reviews & reward requests, contact messages) | `/admin/*` | `app/admin/*`, `lib/actions/admin.ts` |
| Payment notifications (webhook) | `POST /api/payments/[provider]` | `lib/server/payments/*` |

Design tokens (navy `#071426`/`#030B18`, gold `#E8B65C`/`#F5D18A`, grey `#A7B0BF`, Poppins + Inter) live in `app/globals.css`. The logo mark, membership card and Baku skyline are SVG/CSS components in `components/brand/`.

## Data model

`supabase/migrations/001_init.sql`: `users`, `sessions`, `categories`, `partners` (with `is_demo`), `favourites`, `partner_applications`, `contact_messages`, `memberships`, `payment_orders`, `payment_events` (provider notification log, idempotent), `referrals`, `reward_ledger`, `payout_requests`, `rate_limits`.

## How the important parts work

**Authentication.** Email + password, hashed with scrypt. Sessions are random tokens in an httpOnly, SameSite=Lax cookie; only their SHA-256 is stored. Login and sign-up are rate-limited per IP and per email. Every dashboard/admin page and every server action checks the session on the server, and admin actions check the role. Changing a password signs out other devices.

**Membership QR.** The dashboard shows a QR code that encodes `/verify/<user>.<minute>.<HMAC>`, signed with `MEMBERSHIP_QR_SECRET` and re-issued every 60 seconds. The verify page accepts the current and previous minute only and re-checks the membership in the database. Screenshots stop working within two minutes, and revoked, expired or disabled accounts fail immediately. Partners need no app: any phone camera opens the page.

**Payments.** The price comes from server config, never from the browser. A membership is activated **only** by a signed provider notification whose order, amount and currency match. The browser redirect never activates anything. Details, and what must happen before taking real money: [docs/PAYMENTS.md](docs/PAYMENTS.md).

**Referrals.** A referral is recorded when someone registers with a code (`/get-card?ref=CODE` pre-fills it). A reward (`REFERRAL_REWARD_AZN`) is created only when that person's first payment is verified. Fraud guards:
- one reward per referred customer;
- self-referral is impossible (database constraint);
- disabled referrers earn nothing;
- a daily cap per referrer;
- a hold period (`REFERRAL_HOLD_DAYS`, default 14) before a reward becomes available;
- a manual review when the friend signed up from the same network, or paid with the same card, as the referrer;
- reversal on refund.

Members can ask to use their balance toward an EduCard or to withdraw it, but only when `REFERRAL_PAYOUTS_ENABLED=true`. A request reserves the amount. An admin completes it outside the app and records the outcome. A rejected request returns the amount. Nothing is paid out automatically.

**Demo data.** `is_demo` partners are fictional (“Demo Bistro”, “Sample address”), carry a “Demo listing” badge everywhere, are excluded from the sitemap and marked `noindex`, and can't be favourited. Remove them all in Admin → Partners → “Remove demo entries”.

## Map configuration

The map uses Leaflet with OpenStreetMap raster tiles and needs no API key. The default OSM tile servers are for light use only ([tile usage policy](https://operations.osmfoundation.org/policies/tiles/)). For production traffic, set `NEXT_PUBLIC_MAP_TILE_URL` (and `NEXT_PUBLIC_MAP_ATTRIBUTION`) to a tile provider such as MapTiler, Stadia Maps or Mapbox raster tiles. Use a domain-restricted public key; these values are visible in the browser by design. With a custom URL, the dark CSS filter applied to OSM tiles is switched off, so choose a dark style from your provider. Partner coordinates are entered per partner in Admin → Partners. “Directions” opens Google Maps with the partner as destination. “Near me” uses the browser's location only after the visitor allows it, and never stores it.

## Deploying

Any Node host works (Vercel, Render, a VPS). Set the environment variables from `.env.example` on the host. `npm start` runs pending migrations, then starts Next.js. Use a managed Postgres (e.g. Supabase: Session pooler, port 5432).

## Before launch: what still needs real-world input

- **Payments.** Merchant onboarding with Epoint (or another Azerbaijani provider), then verifying the adapter: [docs/PAYMENTS.md](docs/PAYMENTS.md). Until then customers see “Online payments are launching soon”.
- **Real partners.** Add them in Admin → Partners (address, coordinates, discount, terms, photo/logo URLs), then remove the demo entries.
- **Photography.** Category cards use generated artwork. To use photos, add files under `public/images/categories/` and list them in `CATEGORY_PHOTOS` (`lib/categories.ts`). Partner photos are set per partner.
- **Legal.** `/privacy` and `/terms` are drafts and are marked as such on the page. Have them reviewed by a lawyer in Azerbaijan, and add the company details and the refund and payout terms.
- **Referral payout terms.** Decide the payout method, minimum and timing, put them in the terms, then set `REFERRAL_PAYOUTS_ENABLED=true`.
- **Contact details.** Set `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_INSTAGRAM_URL` (shown in the footer and on the contact page when set).
- **Email (optional).** There is no transactional email yet, so there is no password-reset email. Members who forget their password contact support. Adding Resend (as in ZERLAY) is the natural next step.
- **Languages.** The site is in English. Azerbaijani and Russian versions are a recommended next step (`next-intl`, as in ZERLAY).
