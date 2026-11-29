# Development and deployment

## Current boundary

The owner subsequently authorized a dedicated project in **NitaiMahat's Org** and confirmed **$0/month**. **Bangalamukhi Enterprises** (`zrsycityhbntqqmvnevj`, Mumbai) is connected through the existing private `.env.local`; real integration checks passed. See [Supabase setup and verification](SUPABASE_SETUP.md). Preserve this environment file. Website hosting, notifications, public business email, WhatsApp, hours and delivery promises remain unconfigured. The verified shop number is **+977 9841233821**.

## Local website preview

Use Node 22.9+ and npm. On Windows use `npm.cmd` if PowerShell script policy blocks `npm`.

```powershell
npm.cmd ci
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd run dev
```

Open `http://localhost:3000`. With blank backend variables, browsing and material drafts work; submission and staff sign-in clearly remain unavailable. Real contact buttons use the confirmed number.

The default development command uses Webpack to avoid the observed Turbopack filesystem warning on this Windows drive. Use `npm.cmd run dev:turbopack` only when deliberately testing Turbopack. Restart existing development processes to apply script changes.

For an optimized preview:

```powershell
npm.cmd run build
npm.cmd run start
```

## Local database verification

`npm test` executes the actual migration in an isolated PGlite PostgreSQL engine with minimal Auth/Storage schemas. It checks transactions, permissions, RLS, quotation revisions, status transitions and rate limits. These are synthetic in-memory records and disappear after tests. PGlite does not emulate hosted GoTrue, PostgREST or the Storage HTTP API.

For a complete local Supabase stack, start Docker Desktop first. The installed pinned Supabase CLI is v3 and uses `supabase/config.jsonc`. Read `npx supabase --help` and the help for each command before using it. `npx supabase start` starts the local stack. Apply pending migrations with the installed CLI's local migration workflow after reading `npx supabase migration up --help`. Do not use a database reset against any database containing business records. Local signup is disabled; create staff in the local Auth administration interface.

Docker was installed but its daemon was not running during implementation, so a complete container-based Supabase stack was not started.

## Provisioning another environment

The current business project is already provisioned. The following steps are for a fresh environment; do not reapply its migrations or overwrite its configured secrets. Migration filenames match the hosted migration history.

1. Choose an empty project dedicated to this business, preferably in a suitable nearby region. Inspect tables and existing policies before applying anything. The supplied migration creates new tables; table-name collisions require a reviewed migration strategy. Do not apply it blindly to another application's database.
2. Review the SQL files in `supabase/migrations/`, take any necessary backup, and apply them in order using a reviewed migration deployment. Record migration history consistently if mixing methods. Do not apply a file twice.
3. Check that the `material-lists` bucket is private, its size/type limits match the app, and no public policies expose it. Existing bucket configuration is not silently overwritten by the migration.
4. Disable public signups and anonymous sign-ins in the hosted Auth configuration. Create/invite each staff account through the trusted Auth administration interface. Set a strong password and test the sign-in flow.
5. Associate the created Auth UUID with the protected membership table, using a real UUID and name:

```sql
insert into public.staff_accounts(user_id,name,role)
values ('REPLACE-WITH-AUTH-USER-UUID','REPLACE-WITH-STAFF-NAME','owner');
```

Use `staff` for ordinary employees. Never derive permission from user-editable metadata. To revoke access, set `active=false`; both the API and RLS check the current membership.

6. Configure server variables using the deployment host's secret store. Never paste private keys into chat or commit `.env.local`.
7. Sign in at `/admin`, import examples as drafts, confirm actual products, and publish only verified records. Fill business settings using confirmed information.
8. Run the live acceptance checklist before sharing the site publicly.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Actual HTTPS domain; used by canonicals, schema, sitemap and printed QR links. Rebuild after changes. |
| `NEXT_PUBLIC_BUSINESS_PHONE` | Confirmed fallback phone, prefilled as `+9779841233821`. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional verified messaging account; blank by default. Phone confirmation does not establish WhatsApp use. |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Optional confirmed fallback email. |
| `SUPABASE_URL` | Dedicated project's API origin; server only. |
| `SUPABASE_PUBLISHABLE_KEY` | Auth API key, server only in this architecture. Legacy anon keys are compatible. |
| `SUPABASE_SECRET_KEY` | Server-only secret/service-role key. Never prefix it with `NEXT_PUBLIC_`. |
| `INQUIRY_TOKEN_SECRET` | At least 32 random characters; stable HMAC secret for idempotent receipt recovery. |
| `TRUSTED_IP_HEADER` | Only a header overwritten by your trusted reverse proxy. Blank means one shared rate-limit bucket. |
| `INQUIRY_NOTIFICATION_WEBHOOK` | Optional HTTPS endpoint controlled by the business. |
| `NOTIFICATION_WEBHOOK_SECRET` | HMAC secret shared with that endpoint. |
| `NOTIFICATION_CRON_SECRET` | Bearer secret for the notification retry endpoint. |
| `ENABLE_LOCAL_DEMO` | Explicit legacy synthetic tools during development only. Production always disables them. |

Generate random secrets locally with a password manager or `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Do not rotate the inquiry secret casually: retries on an earlier form depend on it. Existing saved status codes are checked by their stored hashes.

## Hosting

This is a Node-backed Next.js 16 application, not a static export. Use a commercial-use-compatible Next.js host or managed Node service with HTTPS, persistent environment secrets, request limits and logging. No application records belong on the host's ephemeral filesystem. Run `npm ci`, `npm run build`, then `npm start`. Configure the provider's port convention where required.

The intake body is capped at 4 MB including multipart overhead; each attachment is capped at 3 MB and up to three files are accepted. Keep the reverse proxy's limit consistent and test over mobile data. All customer files remain in Supabase Storage. Request cookies are HttpOnly/SameSite Strict and secure on HTTPS. Staff access expires after at most one hour, with reauthentication rather than browser-stored refresh tokens.

The language proxy sets an internal route-language header; root rendering reads it, so public pages render on demand. Product data is fetched once per request through React request memoization. Images remain optimized and interactive Maps remain user-loaded. Measure real hosting latency before choosing longer-lived caching.

## Notification transport

The optional webhook receives JSON containing an event name, notification ID, inquiry ID and dashboard path; it receives no customer name, phone or file. Verify `X-BE-Signature` as a hexadecimal HMAC-SHA256 of the exact request body. Deduplicate `Idempotency-Key`, then deliver an alert through the channel you explicitly configure. The application has not signed up for an email/SMS service.

Configure a scheduler to POST to `/api/notifications/dispatch` with `Authorization: Bearer <NOTIFICATION_CRON_SECRET>`, for example every five minutes. Keep the secret out of URL query parameters. Monitor failed/pending rows. Follow-up reminders currently appear in the dashboard; no automatic customer messages are sent.

## Operations

- Restrict hosted dashboard access, enable account MFA where available, and review staff access regularly.
- Configure trusted proxy rate limits and bot filtering as traffic requires. App rate limits are durable PostgreSQL counters; without a trusted IP header all visitors share a conservative bucket.
- Establish database/storage backup and restore procedures, retention/deletion policy and a business-owned account recovery process.
- Database and object storage cannot share a transaction. A failed/abandoned submission can leave private orphan files. `node --env-file=.env.local scripts/cleanup-material-uploads.mjs` is a dry-run count of unreferenced objects older than 48 hours. Review backups and pending submissions before using `--apply`, during a maintenance window when old forms are not being retried. Schedule only after reviewing this operational procedure; do not delete files involved in recent or ambiguous submissions.
- Uploaded documents are validated by size, MIME, extension and magic bytes and delivered as downloads. Malware scanning, full document parsing and image re-encoding are not implemented.
- Private capability links must stay out of public analytics, access-log exports and social posts. Configure production log retention appropriately. Staff file redirects and private pages use no-store/no-referrer protections.
- The intake/quotation RPCs are service-role only; all mutations pass through server validation and current membership checks. Anonymous users have no direct private-table writes.
- Run the Supabase security/performance advisors after real migration deployment, verify no public Storage access, and check every protected API using an anonymous and nonstaff account.

## Operating costs

Checked on **24 November 2026**, in USD; exclude taxes, exchange rates and overages:

| Item | Verified price or planning estimate |
| --- | --- |
| Local development / PostgreSQL tests | No service subscription required. |
| Supabase Free | Published at $0/month, with quotas; pauses after one week of inactivity. Suitable for evaluation, with operational tradeoffs. |
| Supabase Pro | Published from $25/month; usage and additional resources can increase cost. |
| Vercel Pro, if selected | Published at $20/month starting price; confirm seats and usage at checkout. Hobby is restricted to personal, noncommercial use. |
| Domain | Planning estimate $10–30/year; obtain a registrar quote for the chosen name/TLD. |
| Notifications | No paid transport selected; cost depends on the actual endpoint/channel. |

An example paid combination of the listed starting plans is **$45/month before domain, taxes and overages**. This is arithmetic for an option, not a required spend or a final quote. An existing compatible commercial host may lower incremental cost.

Sources: [Supabase pricing](https://supabase.com/pricing), [Vercel pricing](https://vercel.com/pricing), [Vercel fair-use restrictions](https://vercel.com/docs/limits/fair-use-guidelines). Recheck before purchasing. No paid resources were created.
