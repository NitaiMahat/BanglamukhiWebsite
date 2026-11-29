# Implementation report

Prepared locally on **24 November 2026**, then connected with explicit approval to a dedicated Supabase Free project. Real hosted integration checks passed through the local production preview; the public website itself has not been deployed. See [Supabase setup](SUPABASE_SETUP.md).

## Original weaknesses

The original Next.js application had a useful 88-product example catalog, English/Nepali translations, local product images, search, calculators, map and technical metadata. However, customer inquiries, attachments, quotations and admin records were browser-local demonstrations. Attachment bytes were never uploaded. The public demo gate was not staff authentication. Revenue/payment/customer figures were synthetic. Sample pricing and bargaining occupied valuable homepage space, and an unverified supplier relationship appeared in public copy. There was no cross-device inbox, real follow-up workflow, attribution-to-order tracking or private production storage.

No Git repository was present in this workspace, so no commit or branch was created.

## Implemented changes and their business purpose

| Capability | Result | Business purpose |
| --- | --- | --- |
| Inquiry-focused homepage | Material-list callout, local contact, stages and contractor section | Give local visitors a direct next action |
| Persistent material list | Catalog/custom items, notes, uncertain quantities, photo/PDF intake | Accept the way customers already describe construction needs |
| Transactional intake | Validated server save, unique reference, capability status code, deduplication | Prevent lost leads and false confirmations |
| Private uploads | Size/type/signature checks, hashed storage paths, authorized expiring downloads | Let staff read handwritten lists without public file exposure |
| Enabled-staff sign-in | Supabase Auth, server-verified sessions and current membership | Protect real customer records |
| Phone/walk-in entries | Minimal form with optional phone | Include the shop's existing customer channels |
| Inquiry workflow | Status history, internal notes, follow-up tasks and outcomes | Keep quotations from being forgotten |
| Itemized quotations | Server totals, revisions, validity, manual issue/acceptance | Make pricing discussions clear and reviewable |
| A4/PDF and sharing | Shared print template, browser Save as PDF, revocable private links | Share a professional written quotation through familiar channels |
| Customers and imports | Profiles, recent histories, relationship filters, CSV preview | Support former-customer recovery and contractor follow-up |
| Public catalog controls | Draft/published states, price modes and verified availability | Avoid advertising fabricated prices or stock |
| Private estimated contribution | Owner-only cost/collection entries and warning threshold | Evaluate worthwhile orders beyond sales volume |
| Attribution and QR tools | UTM capture, action events, real outcomes and local QR generation | Compare outreach activities using recorded business results |
| English/Nepali routes | Server-rendered `/ne/...`, canonical/hreflang and sitemap | Support both customers and search indexing |
| Configuration and documentation | Verified phone, blank unknown facts, setup/staff/launch guides | Make handoff practical for a family-run shop |

## Architecture and data boundaries

```mermaid
flowchart LR
  Customer[Customer / phone visitor] --> Website[Next.js public site]
  Website --> Intake[Validated inquiry API]
  Intake --> DB[(Supabase PostgreSQL)]
  Intake --> Storage[Private material-list storage]
  DB --> Outbox[Notification outbox]
  Outbox --> Webhook[Optional configured business alert]
  Staff[Enabled owner / staff] --> Auth[Supabase Auth]
  Auth --> Workspace[Next.js staff APIs]
  Workspace --> DB
  Workspace --> Storage
  DB --> Quote[Private quotation / A4 print]
```

The service key stays in server-only code. Anonymous users cannot write private tables or invoke ingestion RPCs directly. Staff reads use current protected membership; direct Data API reads also face RLS. Owners alone can access the cost table or change the public catalog/settings/campaign spend. Customer receipt codes and quotation links are high-entropy capabilities stored as hashes. Shared quotations select commercial fields and customer name only, never phone numbers, attachments or private costs.

## Database schema

The migration creates 24 application tables (plus the private membership helpers). No existing live tables were inspected or mutated because the owner requested local preparation.

| Group | Tables |
| --- | --- |
| Access/configuration | `staff_accounts`, `business_settings`, `activity_logs`, `rate_limits` |
| Public catalog | `product_categories`, `brands`, `products`, `product_variants` |
| Customer relationships | `customers`, `customer_interactions`, `follow_up_tasks` |
| Intake | `inquiries`, `inquiry_items`, `inquiry_attachments`, `inquiry_history` |
| Quotations | `quotations`, `quotation_items`, `quotation_revisions`, `quotation_costs` |
| Recorded purchases | `orders`, `order_items` |
| Growth/delivery | `campaigns`, `conversion_events`, `notification_outbox` |

`customers` connect inquiries and recorded orders. Each inquiry has lines, files, history and follow-ups, plus at most one current quotation with immutable revision snapshots. Accepted orders copy the issued line details. Costs are isolated from customer documents and ordinary staff reads. Indexed foreign keys/status/date fields support the main inbox queries. RLS is enabled across application tables. RPC mutations are service-role only, use fixed search paths and enforce atomic intake, optimistic quotation versions and explicit order confirmation.

## Files added and modified

- Application routes: `src/app/layout.tsx`, `page.tsx` through its Home component, `quotation/`, `admin/`, `admin/quotes/[id]/`, `contractors/`, `requests/`, `q/[token]/`, `ne/[[...segments]]/`, `demo/admin/`, `demo/quotation/`, product/category metadata, `about/`, `prices/`, `privacy/`, `blog/`, `contact/`, sitemap and robots. The product loading boundary was removed so unknown products return HTTP 404 before streaming begins.
- APIs: `src/app/api/inquiries/`, `inquiries/status/`, `events/`, `notifications/dispatch/`, all `staff/` handlers, and restrictions on legacy `api/admin/` routes.
- UI: `business-provider`, `growth-home`, `growth-tools`, `inquiry-form`, `material-list`, `request-status`, `contractor-content`, `staff-dashboard`, `staff-inquiry`, `staff-quote-editor`, `staff-customers`, `staff-settings`, `staff-catalog`, `quote-document`, `quote-sheet`, `acquisition-tracker`, plus catalog/product/header/footer/contact/privacy/calculator/localization integration.
- Shared code: `backend`, `business-domain`, `business-records`, `business-settings`, `public-business`, `public-pricing`, `notifications`, `material-draft`, `upload-validation`, `customer-csv`, `conversion-tracking`, `language-context`, `localized-routes`, store/types/search/link updates and translation entries.
- Infrastructure: `src/proxy.ts`, `src/app/business.css`, `next.config.ts`, `.env.example`, `package.json`, lockfile, `supabase/config.jsonc`, migration, `scripts/cleanup-material-uploads.mjs`.
- Tests: business-domain/database tests; updated customer, locale, image and interaction workflows; new staff, server-language and A4/PDF checks; Playwright action timeout.
- Documentation: all six requested root guides plus `IMPLEMENTATION_PLAN.md`; older demo documentation is retained with precedence explained in README.

## Validation

The actual migration has been executed in isolated PGlite PostgreSQL, with synthetic Auth/Storage schemas. Tests cover RLS and denied writes, anonymous/nonstaff isolation, disabled staff, atomic intake rollback, deduplication, outbox creation, server-calculated quotation totals, stale revisions, link invalidation, explicit order creation, owner-only costs, follow-ups, lost reasons and rate limits. Business-rule tests also cover phone normalization, file signatures, CSV quoting, attribution and rejection of sample prices as verified prices.

The browser suite checks production-rendered customer pages, mobile layouts, language detection/navigation, local drafts, simulated successful/failed HTTP contracts, staff screens with mocked authenticated responses, customer import preview, QR generation, server-rendered Nepali metadata and the actual quotation print template in Chromium. Browser fixtures do **not** establish that hosted Supabase Auth/Storage or an external notification endpoint is connected.

Final results:

| Check | Result |
| --- | --- |
| `npm run lint` | Passed, no errors or warnings |
| `npm run typecheck` | Passed |
| `npm test` | 36 passed, including 8 tests executing the real migration in PostgreSQL |
| `npm run build` | Passed with Next.js 16.4.6 |
| `npm run test:e2e` | 41 passed against the isolated production preview on port 3100, no skips |

The final database security assertions were also rerun successfully after the full suite. Browser coverage includes 320, 375, 768, 1024 and 1440 pixel widths in English/Nepali. The actual quotation template generated A4 PDFs in both languages. Screenshots were visually reviewed. Local artifacts: `.qa/quotation-en.pdf`, `.qa/quotation-ne.pdf`, `.qa/growth-home-desktop.png`, `.qa/material-list-mobile.png`, `.qa/contractor-nepali-mobile.png`, `.qa/staff-signin-desktop.png`. The Playwright report is `playwright-report/index.html`. These contain synthetic test data, not live business records.

Subsequent hosted checks passed for real owner sign-in, private upload/download, idempotent inquiry intake, receipt privacy, follow-ups, issued quotation totals/sharing, explicit order creation and ordinary staff/nonstaff access restrictions. Chrome also verified the real owner session cookie and logout. Synthetic records, uploaded test files and temporary Auth users were removed. Security, performance and health advisors were reviewed; seven foreign-key indexes were added. Remaining notices are informational: deliberately inaccessible rate-limit records and indexes that have not yet served real traffic. External notification delivery remains unconfigured.

## Material limitations and remaining priorities

Phone interaction improvements were verified with touch-enabled Chrome emulation: 44-pixel menu/language/remove controls, readable input text, scrollable menus on short screens, search with an accessible name, outside-tap/Escape dismissal, and an assistance bar that hides while editing fields. The new eight-test mobile suite covers navigation/search at 320/390/430 pixels, English/Nepali custom lists and file submission, touch-only filtering/quick view, calculators and owner forms. The full 41-test suite also checks layout widths through 1440 pixels. The browser preview disables the hosted backend and intercepts submission writes; real phone hardware testing remains on the pre-launch checklist.

1. **Before public launch:** deploy the website with the configured server secrets, then verify trusted proxy behavior, notifications/retry scheduling, backups and owner-approved business facts. Repeat the complete deployment acceptance checklist on two devices. The dedicated backend, owner membership and private Storage have already passed the documented hosted checks.
2. **Business decisions:** actual stock/prices, delivery areas/charges, tax treatment, payment terms, hours, messaging account and real shop photographs still need confirmation. The verified phone is configured. Public catalog examples must become reviewed published database records before launch.
3. **Operations:** orphan uploads require a reviewed cleanup routine. The supplied script is dry-run by default and does not run automatically. Document malware scanning, full image/PDF parsing, account recovery UI, MFA enrollment UI and general order correction/returns are not implemented.
4. **Scope/scale:** dashboard histories and reports use explicitly labeled record windows. Full pagination, lifetime financial reporting, accounting reconciliation, customer merge tools, bulk product editing, variant/specification editing UI and a dedicated project entity are future improvements. Existing variant/specification records and internal identifiers are supported by the schema and public catalog.
5. **Quotation documents:** PDF uses the browser's print-to-PDF capability, with the actual template tested in Chromium. There is no paid document service or server-side PDF renderer. Public quote/customer access is capability-based, not an account system; treat links as private.
6. **Analytics:** action clicks are best-effort; confirmed inquiry/quotation/order events are transactional. Campaign contribution covers accepted quotations with entered costs, not unrecorded expenses or causal advertising lift. No external analytics receives contact fields.
7. **Configuration:** the exact map and fallback SEO identity are centrally configured in code; business contact/content settings are owner-editable. Product categories and the existing editorial library are maintained in source, not a full content-management system.
8. **Deliberately postponed:** checkout, lending/credit approval, automatic discounting/counteroffers, nationwide marketplace, ERP, AI chatbots, paid messaging and new unverified calculators.

Setup, deployment and verified-versus-estimated operating costs are in `DEPLOYMENT.md`. Owner/staff instructions are in `ADMIN_GUIDE.md`; required facts and final gates are in `PRE_LAUNCH_CHECKLIST.md`.
