# Current localization behavior

English public URLs now have server-rendered Nepali equivalents under `/ne`, with canonical/hreflang links and sitemap alternates. See [the implementation report](../IMPLEMENTATION_REPORT.md). The historical client-only SEO boundary described below has been replaced; browser preference detection and explicit language persistence are retained.

---

# English and Nepali

The visible interface is bilingual across the home, catalog, category, product, price, calculator, about, contact, blog, quotation, image-credit, privacy, loading/error and demo administration pages. All seeded product/category names, descriptions, variants, specification labels/values, selling units, form labels, validation, notifications, status/history messages and printed quotation text have Nepali coverage.

Manufacturer acronyms such as TMT, OPC, PVC and PPR remain recognizable. Publisher/creator names, license identifiers, file names, phone numbers and quotation references retain their original spelling. Customer-entered names, addresses, notes and messages are never machine-translated. The system-added help note is translated separately.

## Automatic defaults and manual choice

1. An explicit language choice always wins. It is stored under `bangalamukhi-language-v1` and synchronized between tabs. Valid language selections from older commerce records are also preserved. The switch remains available in the top bar on every screen size.
2. On a new visit, a Nepali browser language or Nepal time zone (`Asia/Kathmandu` or the older `Asia/Katmandu` spelling) selects Nepali immediately after hydration.
3. A small same-origin `GET /api/locale` checks hosting-provided approximate country metadata. Nepal (`NP`) selects Nepali if the visitor has not made a manual choice in the meantime. The endpoint recognizes Vercel's `x-vercel-ip-country` and Cloudflare's `cf-ipcountry`; unsupported hosts return `null` and keep the browser fallback. Responses are private and not cached. The request times out after two seconds without blocking the site.
4. Otherwise the initial language is English. Failed/blocked network requests still allow the switch and browser fallback. With storage blocked, a manual selection works for the current application session, but cannot survive a reload. Clearing site storage removes the preference.

No precise device geolocation is requested. There is no permission prompt, external IP-lookup service, paid API, credential, IP-address storage or language redirect. Country hints and browser settings are estimates; the always-visible manual switch is authoritative. A VPN or changed device settings can affect the initial estimate.

Header references: [Vercel request headers](https://vercel.com/docs/headers/request-headers), [Cloudflare HTTP headers](https://developers.cloudflare.com/fundamentals/reference/http-headers/).

## Implementation and adding content

- `src/lib/locale.ts`: language type, country/browser/time-zone detection, Devanagari digit normalization.
- `src/app/api/locale/route.ts`: same-origin, no-store country hint endpoint. Hosts without country headers need no configuration; browser fallbacks still work.
- `src/lib/translations/messages.json`: interface copy and reusable interpolation templates (`{v0}`, `{v1}`).
- `src/lib/translations/admin.json`, `privacy.json` and `image-credits.json`: route-specific messages registered with `registerTranslations` when the respective view module loads. Keep shared messages in `messages.json` so unrelated routes do not need these packs.
- `src/lib/translations/catalog.json`: catalog, categories, units and image descriptions/rights labels.
- `src/lib/i18n.ts`: pure translation, bilingual search, NPR/number/date formatting and system-note translation.
- `src/lib/catalog-search.ts`: cached product indexes containing each individual English and Nepali field, independent of the selected display language. Empty queries skip indexing; replacing an edited product builds a fresh index.
- `src/lib/use-translation.ts`: reactive client helper subscribing only to the language value.
- `src/lib/use-document-metadata.ts`: localized browser-tab titles and descriptions.
- `src/components/localized-validation.tsx`: Nepali browser validation popovers; clears custom errors when corrected or when the language changes.
- `src/app/locale.css`: Devanagari font fallbacks, natural letter spacing and adequate line height, without downloading an external font.

Use `const { tr, money, dateLabel } = useTranslation()` in a client view. Wrap visible copy/accessible labels in `tr("English source text")`, and add the Nepali value to the appropriate dictionary. Use `tr("Quick view {v0}", { v0: product.name })` for dynamic sentences. Dates use Gregorian source dates displayed with Nepali month names/numerals and Kathmandu time; this is not a Bikram Sambat conversion. Explicit month names and digit conversion avoid browser locale-data differences.

Keep slugs, IDs, category keys, selling-unit keys, option values and persisted quote lines canonical. Translate only their display labels. The admin editor shows translated existing text but restores its original canonical value if unchanged, so editing a price does not rename a material or change a chosen variant. Input fields for quantities continue using standard numeric controls; contact fields also accept Nepali digit phone numbers and normalize them before validation/storage.

New arbitrary staff/customer text cannot be automatically translated by this offline dictionary. When real stock arrives, add reviewed Nepali names/descriptions/variants/specifications alongside the English source. Review customer terminology with Rabi and several Nepali-speaking customers before launch.

## Rendering and SEO

Existing English URLs, static server metadata, structured data and indexable product/category HTML are preserved. The saved/automatic display language is applied after hydration; a first load can briefly display the default English content. Page content, document language and browser-tab titles/descriptions then follow the selected language. Language changes do not reload the page or empty the basket.

This does not create separate `/ne` URLs or Nepali server-rendered search listings. A production multilingual SEO rollout should add explicit locale routes, localized server dictionaries, canonical/hreflang entries and localized structured data using the real shared catalog.

## Verification

`tests/locale.test.ts` covers country/browser/time-zone detection, digit handling, currency/dates, interpolation, bilingual search and translation coverage for every seeded category/product/variant/specification. `e2e/localization.spec.ts` covers country defaults, manual choice persistence and cross-tab synchronization, offline fallbacks, delayed-response races, malformed commerce storage, a Nepali offer/counter/confirmation/print journey, calculator transfers, form validation, Nepali phone input, catalog editing and responsive customer pages/dialogs at 320, 375, 768, 1024 and 1440 pixels. The existing English and bilingual blog workflows remain part of the full suite.
