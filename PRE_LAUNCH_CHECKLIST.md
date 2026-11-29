# Pre-launch checklist

## Configuration and business facts

- [x] Business name/address/contact person retained from owner-supplied project context.
- [x] Owner confirmed shop phone: +977 9841233821.
- [x] Owner authorized a dedicated Supabase project in NitaiMahat's Org and confirmed $0/month.
- [ ] Confirm the public HTTPS domain and set `NEXT_PUBLIC_SITE_URL` before printing any QR codes.
- [x] Connect a dedicated Supabase project, apply/review migrations and run security/performance/health advisors.
- [x] Create/test the owner account; verify ordinary staff/nonstaff using temporary accounts, then remove them. Public signup/anonymous sign-ins are disabled.
- [x] Save local server credentials and a strong stable inquiry-token secret in private `.env.local`.
- [ ] Add required real employee accounts and transfer server credentials into the public host's secret store.
- [ ] Confirm hours, messaging channel/account, email and customer-facing business description.
- [ ] Confirm the exact map/location remains correct. No coordinates or hours have been invented.
- [ ] Review the actual material range, names, units, brands, sizes and representative images. Import drafts and publish only confirmed records.
- [ ] Confirm actual delivery capabilities, areas, charges, payment methods, quotation validity and tax treatment.
- [ ] Supply actual shop photos and permission for any customer/project images or testimonials. No invented reviews or statistics are included.

## Security and operations

- [x] Verify private database records are inaccessible to anonymous and ordinary nonstaff accounts through the Data API.
- [x] Verify only owner accounts can read costs/change settings/catalog, and staff cannot promote themselves.
- [x] Confirm the Storage bucket is private and lacks public access policies.
- [ ] Test sign-in, expired sessions, sign-out, disabled staff and rejected cross-origin mutations on the actual host.
- [ ] Configure the trusted IP header only after confirming the host overwrites it; test rate limits with real proxy behavior.
- [ ] Establish backups, a restore rehearsal, account recovery and an owner-approved retention/deletion process.
- [ ] Arrange private orphan-upload cleanup and decide whether document malware scanning is required for your usage.
- [ ] Configure reference-only notification delivery, HMAC verification, deduplication and authenticated scheduled retries.
- [ ] Ensure hosting logs avoid publishing private capability URLs or customer form bodies.
- [ ] Review the privacy notice and staff permissions before collecting real customer data.

## Live acceptance test (requires the actual integrations)

- [ ] On a small Android phone, follow a UTM/QR link, browse a material and add it to a list.
- [ ] Add a custom fitting with unknown quantity and upload a genuine handwritten JPG/PNG or PDF.
- [ ] Submit without an account. Verify a database row, items, private file, history, source and notification outbox entry.
- [ ] Confirm the shop receives the configured alert and sees the same inquiry in `/admin` on another device.
- [ ] Retry the submission; verify one inquiry/reference, not a duplicate lead. Force a save failure and confirm no false success.
- [ ] Confirm oversized, unsupported and spoofed-type files are rejected; test private downloads anonymously and as staff.
- [ ] Enter a phone/walk-in inquiry with no phone number in under 30 seconds.
- [ ] Create a checked quotation, save a revision, generate a private link, print and save A4 PDF in English and Nepali.
- [ ] Verify stale edits are rejected, old share links are revoked on revision, and private costs never enter customer HTML, PDFs or API responses.
- [ ] Schedule a follow-up; verify it appears when due in the staff device's time zone.
- [ ] Confirm a real test order against a valid issued quote, record costs/collection and verify outcome/source reporting.
- [ ] Copy a prior quotation list into a fresh request; verify old prices/contact data do not carry over.
- [ ] Preview a CSV with duplicates and bad phones. Confirm that imports never send messages or grant marketing permission.
- [ ] Check English/Nepali URLs, metadata, hreflang, map fallback, keyboard navigation and widths of 320/375/768/1024/1440 pixels.
- [ ] Run build, lint, types and all tests against the final configured deployment; check provider upload/time limits and real mobile performance.

## Ask the owner before launch

Actual catalog and sourcing ability; supplier relationships; shop photos; opening hours; customer messaging preference; delivery areas/capacity/charges; payment arrangements; quotation terms; accountant-verified tax treatment; staff names/roles; notification recipient/channel; privacy/retention policy; domain and monthly operating budget. The known phone number alone does not confirm WhatsApp or SMS use.
