# Bangalamukhi Enterprises

A bilingual Next.js 16 platform for the family-owned hardware and construction-material business in Thaiba, Godawari, Lalitpur, Nepal. Its primary task is to help customers send material requirements and help staff turn those inquiries into checked quotations, follow-ups and recorded orders.

**Current state:** connected locally to the dedicated **Bangalamukhi Enterprises** Supabase Free project in Mumbai, with the owner's approval. Real Auth, database, private uploads and business workflows have passed integration checks. The owner login is `mahatnitai@gmail.com`; its generated password is saved privately in `.qa/owner-login.txt`. The 88 catalog examples are private drafts awaiting review. Website hosting and external notifications remain unconfigured. See [connection and verification details](SUPABASE_SETUP.md). The verified call number is **+977 9841233821**; a messaging channel has not been confirmed.

## Run

Requires Node 22.9+ and npm. On Windows use `npm.cmd` if PowerShell blocks `npm`.

```powershell
npm.cmd ci
# For a fresh checkout only; preserve the existing configured .env.local:
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd run dev
```

Open `http://localhost:3000`. Material drafts work without external accounts. To test the optimized app, run `npm run build` followed by `npm start`.

`npm.cmd run dev` uses Webpack because Turbopack reports slow filesystem access on this Windows project drive. `dev:webpack` is an equivalent explicit command; `npm.cmd run dev:turbopack` is available for comparison on a faster development filesystem. Restart an already running dev server after changing these scripts. This changes the development bundler; it does not change the drive's physical speed or Supabase configuration. Production builds still use their existing bundler.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
```

Playwright uses installed Chrome on Windows. Override `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when necessary. By default it builds and starts an isolated production preview on port 3100 with the hosted backend disabled, using example products and intercepted write requests. The connected development server stays on port 3000. Set `BASE_URL` only when deliberately testing another server. Unit/database tests use isolated in-memory PostgreSQL through PGlite; Docker and hosted credentials are not required. Additional real Auth/Storage/PostgREST checks passed against the dedicated project through the local production preview; repeat the deployment acceptance checklist on the eventual public host.

Phone interaction coverage lives in `e2e/mobile.spec.ts`: touch navigation/search at 320, 390 and 430 pixels, scrollable short-screen menus, English/Nepali material lists and attachment submission, catalog filters/quick view, calculators and owner workspace forms. Mobile controls have larger touch targets and readable input text; the bottom assistance bar hides while editing a field. Browser emulation supplements testing on actual Android/iPhone devices before public launch.

## What changed

- The homepage now prioritizes material-list submissions, local contact, construction-stage discovery and contractor relationships. Unverified supplier claims and sample-price promotions have been removed.
- `/quotation` is a persistent material list with product quantities, specification notes, custom/uncertain materials and private photo/PDF submission. Contact details are not stored in new local quotation drafts.
- Server intake validates fields and files, prevents duplicate retries, saves all inquiry records transactionally and queues a reference-only notification. A success message requires a confirmed database save.
- `/admin` now requires an enabled Supabase Auth staff account. It supports real inquiries, phone/walk-in entry, notes/history, follow-ups, customers, quotation revisions and recorded outcomes. Empty databases show empty states, not sample sales.
- Quotations have checked line totals, discounts, transport, optional verified tax amounts, validity, printable A4/PDF output and revocable private sharing links. Only an explicit valid-quotation acceptance creates a recorded order.
- Owners control public catalog publication, pricing modes and availability, business settings, campaign spend and private estimated contribution/collection records. Public documents and ordinary staff accounts exclude costs.
- Customer CSV imports have validation, duplicate detection and preview/confirmation. Outreach templates are copy-only. QR cards generate locally, without an external QR API.
- English URLs and `/ne/...` Nepali URLs have server-rendered metadata, canonical/hreflang links and sitemap entries. Existing buying guides, product imagery, search, calculators and accessible interactions are retained.
- Technical business/product schema includes verified identity without fabricated offers, reviews or sales statistics. Google Maps loads only when requested.

## Catalog and legacy data

Without a backend, the existing 88-product catalog remains a clearly labeled example selection. Its sample prices are hidden from customer pricing. Once configured, the public catalog reads only published database records and never falls back to fabricated availability on a database failure. Import examples as private drafts and verify each record before publishing. Unknown availability reads **Contact for availability**.

The former browser-only offer/admin tools remain at `/demo/quotation` and `/demo/admin` only when `ENABLE_LOCAL_DEMO=true` during development. They are always unavailable in production. Existing local demo records are not migrated into the business database. Do not use the legacy demos for real customer data.

## Architecture

```text
src/app/                      Next.js routes, metadata and server handlers
src/app/ne/                   Server-rendered Nepali route variants
src/components/material-list  Persistent requirements and customer intake UI
src/components/staff-*        Simple authenticated business workflows
src/components/quote-sheet    Shared customer document / PDF print template
src/lib/backend               Server-only Auth, authorization, validation boundaries
src/lib/business-domain       Pure inquiry and quotation rules
src/lib/public-business       Published catalog and verified public settings
src/lib/notifications         Durable outbox delivery and retry leases
src/proxy.ts                  Internal route-language header
supabase/migrations/          Reviewed schema, RLS and transactional RPCs
tests/                        Business rules and actual SQL/access tests
e2e/                          Customer/staff UI, accessibility, locale and print checks
```

Public customers do not sign in. Intake uses a restricted server-only service key; private-table writes are not exposed to anonymous clients. Staff mutations verify the current Auth user and active membership on every request. Private-table RLS provides an additional read boundary. Costs have a separate owner-only read policy. No privileged keys are sent to the browser.

## Read before launch

- [Implementation plan and original audit](IMPLEMENTATION_PLAN.md)
- [Implementation report and schema](IMPLEMENTATION_REPORT.md)
- [Business workflows](BUSINESS_WORKFLOWS.md)
- [Local/backend setup, deployment, secrets and operating costs](DEPLOYMENT.md)
- [English/Nepali staff quick start](ADMIN_GUIDE.md)
- [Pre-launch facts, security checks and live acceptance test](PRE_LAUNCH_CHECKLIST.md)

Earlier documents in `docs/` describe the original demo, imagery and previous performance/localization checks. The root documents above describe the transformed application and take precedence where the old demo behavior differs. The exact business map and fallback SEO identity remain in `src/lib/config.ts`; changes require a reviewed deployment. Runtime contact settings are managed by the owner.
