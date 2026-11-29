# Business workflows

## Customer → inquiry → quotation → order

1. A customer opens the homepage, material catalog, contractor page or a campaign QR link. A material list can contain catalog products, custom descriptions, uncertain quantities and specification notes.
2. A photo/PDF is also sufficient to begin. Customers supply a name, phone and permission to contact them. They never need an account.
3. The server validates fields, origin, size and file signatures, applies a database rate limit, stores private files and atomically saves the inquiry, customer association, items, attachment metadata, initial history, acquisition tags and notification job.
4. The customer sees a reference and private status code **only after a successful database response**. A retry in the same form uses the same key. A failed save leaves the draft intact. Duplicate requests with a changed body return a conflict rather than silently creating a second inquiry.
5. Enabled staff open `/admin`, call the customer, review the list/files, add an internal note and schedule a follow-up. The dashboard shows due tasks; it does not automatically contact customers.
6. Staff enter actual item prices and specifications, a validity date, discounts, transport and any independently verified tax amount. No tax rate is inferred. Drafts and issued quotations remain distinct. Each save records a revision and revokes the previous share link.
7. Staff can open the print view and choose the browser's **Save as PDF**, copy a summary, or create a private sharing link. Creating a link does not send it. Staff choose the recipient and channel themselves.
8. Mark **Order confirmed** only after the customer actually accepts a currently valid issued quotation. The transaction records a frozen order/items snapshot. Issuing a quotation alone never creates an order.
9. Record completion or a lost reason. An order already confirmed can move to completed; corrections to actual orders need owner review outside the current UI. Closed inquiries cannot be reopened by changing a status.
10. Owners can record purchase, transport, handling and other variable costs, a warning threshold and collection status. Estimated contribution is total minus recorded tax and variable costs. It is not final accounting profit.

## Phone and shop customers

Choose **Phone / walk-in inquiry**. Enter a name or identifier, a short requirement and source. A phone number is optional for offline entries. From then on the same quotation, follow-up and outcome workflow applies.

## Former customers and contractors

- Add existing contacts manually, or preview a CSV with `name,phone,customer_type,location,notes`. Imports are limited to 200 rows, validate phones and reject duplicates. An import requires a separate confirmation and never grants marketing consent or sends messages.
- Use customer filters to identify inactive relationships, no recent interactions, pending quotations, contractors, repeat buyers and due follow-ups.
- Record substantive notes and dates. The latest 500 inquiries supply the visible relationship history; this is an explicit scope limit, not a lifetime purchase ledger.
- Copy and customize the outreach templates before contacting a person through the business's usual channel.
- The public contractor page invites project, bulk, sourcing and repeat requirements. It promises no discounts, credit or delivery guarantee.

## Repeat requests

A customer holding a private issued quotation link can copy its material list into a new draft and request updated prices. Prices, customer contact details and attachments are not copied into a new public draft. This is not automatic acceptance of the old quotation or a guarantee of old rates.

## Acquisition and measurement

Campaign links use `utm_source`, `utm_medium`, and `utm_campaign`. First-touch tags are held in session storage; an explicit new UTM source can replace them. Common sources include Google, Maps, Facebook, referrals, QR, calls, shop visits and outreach. A QR medium is recorded as `qr`, with the campaign tag preserving the outreach effort.

Public events contain event names/source/campaign only, never contact fields, raw search terms, document bytes or full referring URLs. Call/message/directions clicks are intent signals. Saved inquiries, quotations issued, orders won/lost and repeat orders are recorded separately. Browser actions are best-effort and can be blocked; transactional inquiry/order events are database-backed.

The dashboard labels its scope: latest 500 inquiries, up to 1,000 customers, latest 10,000 events/cost records and up to 200 campaigns. Supabase's configured API row cap may reduce these limits; raise it deliberately or add pagination before outgrowing the shop-scale interface. Campaign contribution includes only accepted quotations with recorded owner cost entries; missing costs are not inferred as zero expenses. Campaign figures are descriptive attribution, not evidence that an advertisement caused a purchase.

## Notifications

Every inquiry creates an outbox job. With a configured webhook, an after-response task attempts delivery of a reference-only alert. A scheduler can POST to `/api/notifications/dispatch` with its bearer secret to retry. Jobs use leases, attempt counts, exponential backoff and an idempotency header. The receiving webhook should deduplicate the notification ID because delivery is at least once. Without a transport, jobs remain pending and the dashboard explicitly says notifications are unconfigured.

## Catalog publication

An owner may import the existing examples as **drafts** with no public price or availability promise. They must confirm each record before publishing. Pricing modes are verified public price, request current price, request bulk quotation and temporarily unavailable price. Stock defaults to **Contact for availability**. Once Supabase is configured, the public site uses published database products; it does not fall back to example stock on a database failure.

English uses the original public URLs. `/ne` and `/ne/...` are server-rendered Nepali variants with reciprocal hreflang and canonical links. Language switching preserves supported route paths and query strings.
