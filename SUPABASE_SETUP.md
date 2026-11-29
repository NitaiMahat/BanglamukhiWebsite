# Supabase connection

The owner authorized creation in **NitaiMahat's Org** and explicitly confirmed the quoted **$0/month**. The dedicated **Bangalamukhi Enterprises** Free project is active in Mumbai (`ap-south-1`).

- Project reference: `zrsycityhbntqqmvnevj`
- [Project dashboard](https://supabase.com/dashboard/project/zrsycityhbntqqmvnevj)
- API origin: `https://zrsycityhbntqqmvnevj.supabase.co`
- Local website: `http://localhost:3000`; owner workspace: `/admin`
- Owner email: `mahatnitai@gmail.com`
- Generated owner password: private local `.qa/owner-login.txt`. Move it to your password manager and delete that file afterward. It has not been printed in chat or sent by email.

The existing `.env.local` holds modern publishable/secret keys and a cryptographically random inquiry-token secret. It is ignored by Git. Preserve this file and keep server keys out of browser code. The temporary CLI key export was removed. The owner's login email has not been added as a public shop contact.

The live public catalog lookup explicitly waits for an incoming request using Next.js `connection()` before querying Supabase. This prevents prerendering from attempting live reads and reporting the framework's render-control signal as a database failure. The footer now asks customers to confirm prices and availability with the shop.

The database has 24 application tables with RLS, restricted transactional functions, and a private `material-lists` bucket limited to JPEG, PNG and PDF files of at most 3 MB each. Public signup and anonymous sign-in are disabled. Staff passwords must have at least 12 characters. One owner account remains; temporary test users were deleted.

The 88 example products were imported as **private drafts**, with unverified prices removed. Nothing has been published as an actual offer. Review products, units, brands, sizes, representative pictures and sourcing ability in the owner's Catalog tab before publishing. The real inbox, customers, orders and analytics are empty after test cleanup.

## Verified against the hosted project

Through a local production preview on port 3001, real HTTP checks passed for owner password sign-in, the enabled membership check, private draft import, inquiry and private PNG upload, duplicate submission recovery, authorized download, denied public download, private receipt lookup, inbox/follow-up persistence, quotation totals, owner-only costs, private sharing and explicit order creation. Anonymous/private Data API restrictions, disabled signup and ordinary staff/nonstaff authorization were also checked. Chrome verified the real owner login, secure HttpOnly session cookie, empty inbox and logout.

The final configured production build passed without catalog prerender errors. A temporary synthetic published product verified English/Nepali product rendering and live sitemap inclusion; deletion immediately restored a 404. Missing products also return 404. All 42 generated browser assets were checked for the actual server key and inquiry secret; neither was present. The final Chrome owner login/logout check passed again.

All synthetic inquiries, customers, quotes, orders, published test products, uploaded objects, events, alerts and temporary Auth accounts were removed. `.qa/hosted-acceptance.json` and `.qa/hosted-owner-dashboard.png` retain local verification evidence without credentials. The automated in-memory suite also passes all 36 tests, including both migrations.

Security, performance and health advisors were reviewed. Seven missing foreign-key indexes were added. No warning/error advisories remain. Informational notices remain for [RLS enabled without a policy](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy) on `rate_limits` (deliberate denial to application roles; server-only access), and [unused indexes](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index) in the new database (retain until real workloads justify changes).

## Maintaining this configuration

The local SQL filenames match hosted migration versions. Add future changes as new migrations; do not reapply existing SQL. The hosted Auth settings are isolated from local development defaults:

```powershell
.\node_modules\.bin\supabase.cmd config diff --workdir supabase/hosted-config --remote=zrsycityhbntqqmvnevj
```

Review the diff before a configuration push. Avoid pushing the full local development configuration to the hosted project.

The website still runs locally. Before public launch, choose hosting/domain, transfer secrets securely, configure `NEXT_PUBLIC_SITE_URL`, verify business facts and catalog publication, establish backups/recovery, select a notification channel and repeat the deployment checklist on real devices. External alerts and customer messages have not been configured or sent. The Free project has service quotas and may pause after inactivity; review its dashboard before relying on it for daily shop operations.
