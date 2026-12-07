# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Karan Collection": a luxury eCommerce store (watches, perfumes, volleyball shirts) plus a Shopify-style admin panel. Next.js 16 App Router + React 19, Tailwind CSS v4, motion/react, Drizzle ORM on PostgreSQL. No Express: the backend is Next route handlers under `src/app/api`. See README.md for env vars.

## Commands

- `npm run dev` / `npm run build` / `npm start`
- `npm run lint`: type check only (`tsc --noEmit`); there are no tests and no ESLint.
- `npm run db:generate`: regenerate `./drizzle` SQL migrations after editing `src/db/schema.ts`. Migrations run automatically on the first `getDb()` call; `./drizzle` must be committed.
- Reset the local database: stop the server and delete `./data/db` (it reseeds on next start).

Machine notes: npm needs `--legacy-peer-deps` (drizzle-orm optional peers). RAM is tight; background dev servers can be killed by the Claude Code memory reaper. For full-page screenshots use Playwright (`channel="chrome"`) and scroll first, since sections animate in on scroll.

## Architecture

- `src/db`: `schema.ts` (all tables and enums such as `ORDER_STATUSES`, `ROLES`), `index.ts` (`getDb()` singleton: PGlite in `./data/db` when `DATABASE_URL` is unset, node-postgres otherwise; runs migrations then `seedIfEmpty`), `seed.ts` (owner account, categories, products with SAMPLE prices/stock, banners; the ids of sample-priced products are kept in settings key `setup.samplePriceIds` for the dashboard checklist).
- `src/lib`: server-only business logic. `orders.ts` prices carts on the server (never trust client prices), creates orders in a transaction with atomic stock reservation (`UPDATE ... WHERE stock >= qty`), and `setOrderStatus` releases/re-reserves stock on cancel/refund/reopen. `catalog.ts` holds storefront queries (cards, best sellers from sales, trending from page views). `settings.ts` stores all store settings as one JSON row (key `store`) deep-merged over `DEFAULT_SETTINGS`. `auth.ts` + `permissions.ts`: DB sessions (cookie `kc_admin`, sha256-hashed in DB), roles owner/manager/staff. `api.ts`: `route()` wrapper, `requireApi(req, perm)` (also checks Origin on mutations), zod `body()`, rate limiting. `stats.ts`/`reports.ts`: dashboard and report queries, day boundaries in `STORE_TZ`.
- `src/app/(store)`: storefront pages (home, shop, product/[slug], cart, checkout, order/[number]?t=token, wishlist, account, help). All `force-dynamic` so admin edits show instantly. Cart, wishlist and recently viewed live in localStorage via `components/store/StoreProvider.tsx`.
- `src/app/admin`: `login`/`forgot`/`reset` are public; everything in `(panel)` goes through `requirePage(perm)` in each page. Client components in `src/components/admin` call APIs through `useApi()` (toast + `router.refresh()`).
- `src/app/api/admin/*`: admin APIs, each starting with `requireApi(req, "<permission>")`. Public APIs: `api/orders`, `api/checkout/quote`, `api/reviews` (go to pending), `api/newsletter`, `api/track` (page views), `api/payments/*`.
- Images: product/banner/category images are URL strings; seeded ones are `/images/kc-NN.jpg` in `public/images`, uploads are Cloudinary URLs or `/uploads/...` served from `./data/uploads` by `src/app/uploads/[...file]/route.ts`. Logos: `public/images/karan-logo*.png`. The product photos still show the old KC branding.

Details that matter:
- Money is stored as integer rupees everywhere (`price`, `salePrice`, order totals); `salePrice` must be lower than `price`.
- Order line items are snapshotted into `orders.items` (jsonb), so deleting a product does not break order history.
- Customers are upserted by phone at checkout; blocked customers cannot order.
- Reviews are never seeded and need admin approval; the Instagram section shows admin-managed banner tiles (placement `instagram`), not the Instagram API.
