# Karan Collection

Luxury storefront (watches, perfumes, volleyball shirts) with online checkout and a full admin panel.
Built with Next.js (App Router), React, Tailwind CSS, Motion, Drizzle ORM and PostgreSQL.

## Run locally

Requires Node.js 20 or later.

```bash
npm install
npm run db:generate      # creates the SQL migrations in ./drizzle (once, and after schema changes)
npm run dev              # http://localhost:3000, admin at http://localhost:3000/admin
```

No database install is needed locally: without `DATABASE_URL` the app uses an embedded PostgreSQL (PGlite) stored in `./data/db`.
On first start it creates the tables, sample catalog, banners and the owner account.

Set the owner login before the first start in `.env.local`:

```
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=a-long-password
SITE_URL=http://localhost:3000
```

Without these, a random password for `admin@karancollection.local` is printed in the server console once.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string for production (Neon, Supabase, RDS...). Omit to use embedded PGlite. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First owner account (used only when the database is empty). |
| `SITE_URL` | Public URL, used for SEO, sitemap, payment return links and reset emails. |
| `STORE_TZ` | Time zone for "today"/"this month" in the dashboard and reports. Default `Asia/Karachi`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Store uploaded images on Cloudinary. Without them uploads go to `./data/uploads`. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_CURRENCY` | Card payments via Stripe Checkout (webhook: `/api/payments/stripe/webhook`). |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE` (`sandbox`/`live`), `PAYPAL_CURRENCY`, `PAYPAL_RATE` | PayPal. `PAYPAL_RATE` converts PKR to the PayPal currency. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | Email for password resets and new-order alerts. Without SMTP, emails are logged to the console. |

Payment methods are switched on in **Admin → Settings**; Stripe and PayPal also need their keys. Bank transfer / JazzCash / Easypaisa is a manual transfer: the customer sees your account details and you mark the order paid.

## Deploy to Vercel (free)

1. `vercel link` (or import the GitHub repo at vercel.com/new).
2. In the Vercel project: **Storage → Create Database → Neon** (free). This sets `DATABASE_URL` automatically.
3. Add environment variables: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SITE_URL` (your `https://<name>.vercel.app`), and the three `CLOUDINARY_*` keys (required for image uploads on Vercel, which has no lasting disk).
4. `vercel deploy --prod`. The first request creates the tables and the sample catalog.

Note: Vercel's free Hobby plan is for personal, non-commercial projects; a live store taking orders should move to the Pro plan.

## Deploy elsewhere

Needs a Node.js host (Vercel, Railway, Render, a VPS); it is no longer a static site.
Use a real PostgreSQL via `DATABASE_URL` and Cloudinary in production, since serverless hosts do not keep local files.

```bash
npm run build && npm start
```
