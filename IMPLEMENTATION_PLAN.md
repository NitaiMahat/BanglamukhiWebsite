# Implementation plan

1. Preserve the Next.js 16 / React 19 foundation, industrial identity, catalog search, English/Nepali support and useful calculators.
2. Replace public browser-only submissions with validated, idempotent server intake and private image/PDF uploads. Fail closed until Supabase is configured.
3. Replace `/admin` with authenticated staff operations: inquiries, offline entry, status history, notes, follow-ups, customers, quotations and recorded outcomes. Isolate legacy demonstration tools behind an explicit local-only switch.
4. Add transactional PostgreSQL migrations, staff membership and RLS, rate limits, notification outbox, quotation revisions, private costing and capability links.
5. Improve the homepage, contractor route, persistent material list, attribution and owner-controlled publication. Use only the verified shop number +9779841233821; messaging, hours and service promises remain unconfigured.
6. Validate business rules, migrations and access boundaries locally; run lint, types, build and browser suites. Document exact verification limits, setup, staff use and launch gates.

## Audit baseline

- No database, real staff authentication, notification delivery or attachment byte storage exists.
- Inquiries and customer records live in localStorage, and the existing admin has an unauthenticated demo gate.
- Catalog prices, inventory, dashboard revenue and payment records are samples. Public examples must not imply verified sale offers.
- Existing catalog search, accessible dialogs, localization, map, technical metadata and list persistence are useful foundations.
- Homepage contains an unverified supplier partnership claim and prioritizes sample pricing/bargaining. Replace these with material-list and contractor inquiry actions.
- No Git repository is present in this workspace; changes will be tracked by a file manifest in the implementation report.

## External configuration boundary

The owner initially requested local preparation, then explicitly authorized creation in NitaiMahat's Org and confirmed the quoted $0/month cost. The dedicated project is now connected and tested; see [Supabase setup](SUPABASE_SETUP.md). Do not change unrelated projects. Notifications and website hosting remain separate launch tasks.
