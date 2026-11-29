# Interface and performance review

Measured against production builds on localhost during the November 2026 interface refresh.

## Storefront speed pass — 20 November 2026

This pass focuses on the customer storefront. Further admin features are deferred.

- Removed repeated homepage trust claims and contact prompts; kept six core categories, with all 50 available in the category directory.
- Render 24 catalog cards initially, with an accessible **Show more materials** button. Search, filters and sorting still operate over all 88 products before taking the visible slice.
- Prefetch links on hover/focus rather than downloading every visible destination on arrival. Header searches use client navigation and correctly refresh successive queries.
- Load Google Maps only on request. Address, listing and directions links remain immediately available.
- Request correctly sized category/product images and use WebP for lower cold encoding cost. All real sourced product photographs and their fallbacks remain.
- Remove the Motion dependency, using a short CSS notification transition. Keep the original house animation, reduced motion and keyboard/touch interactions; data-saver visitors see the completed house.
- Load admin/privacy/image-credit translation packs with their respective routes. Cache number/date formatters and bilingual product search indexes; empty queries avoid indexing entirely. English and Nepali search work regardless of the interface language.
- Add `npm run preview` for an optimized local demonstration. Development mode compiles routes on first request and should not be used to assess production speed.

The following captures use the same Chrome/network/CPU settings described below, with no other browser test suite running. Baseline: `.qa/performance-storefront-before-speed.json`; final: `.qa/performance-storefront-after-speed.json`. Both are single local samples. Body-byte counts exclude the HTML document.

| Metric                        | Mobile 375px, before | Mobile, after | Desktop 1440px, before | Desktop, after |
| ----------------------------- | -------------------: | ------------: | ---------------------: | -------------: |
| Encoded JavaScript body bytes |              219,446 |       197,551 |                238,744 |        197,551 |
| JavaScript requests           |                   14 |            11 |                     18 |             11 |
| Encoded resource body bytes   |              255,001 |       249,700 |                399,159 |        269,614 |
| Encoded HTML body bytes       |               16,335 |        14,865 |                 16,335 |         14,865 |
| Largest Contentful Paint      |               2.85 s |        3.33 s |                 2.55 s |         2.45 s |
| Cumulative Layout Shift       |                    0 |             0 |                      0 |              0 |

Initial JavaScript decreased by approximately **10% on mobile and 17% on desktop**; desktop resource bytes decreased by **32%**. The mobile sample did not improve largest-content paint despite the smaller download. Paint and main-thread timings varied between runs, so these results support a reduction in initial downloads, not a guaranteed percentage improvement in load time. WebP may transfer more bytes than cached AVIF; its cold encoding is cheaper, which this warmed server-cache comparison does not measure.

The saved-Nepali run (`.qa/performance-storefront-after-speed-ne.json`) transferred 197,551 JavaScript bytes, with observed LCP of 3.46 s mobile / 3.30 s desktop and CLS of 0.045 / 0.019. There is no matching pre-change Nepali baseline. English server HTML changes to the chosen display language during hydration, as documented in `LOCALIZATION.md`; this remains a production localization improvement to address with server-rendered locale routes.

Verification: lint, strict TypeScript, 22 unit tests, production build with 165 generated pages, and 32 Playwright workflows. Browser tests cover no unrelated arrival prefetches, explicit map loading, consecutive header searches without reload, 24→48→72→88 catalog loading, search of later products in either language, data saver, quotations/counters/printing, and bilingual layouts at 320/375/768/1024/1440px.

To repeat the Nepali measurement, set `MEASURE_LANGUAGE=ne` before running the measurement script. Use production mode and run measurements separately from builds/browser tests to reduce CPU contention.

## What changed

- An original SVG house-and-workers scene accompanies keyboard-accessible material tabs and direct product links. The blue-and-white hero automatically plays a 4.2-second build sequence when visible, then rests on the finished house. It has no visible labels or playback controls. Reduced-motion users see a static completed house. It adds no image request, video, WebGL or animation dependency.
- Product images expose a quick-view action on hover or keyboard focus. Touch users see the action directly. Quantity and variant controls add materials to the existing quotation list.
- A price-offer illustration responds to a slider, showing total and potential savings. It does not accept or submit offers.
- Short CSS transforms and opacity changes provide feedback, including notifications. Reduced-motion preferences disable movement. The Motion dependency has been removed.
- Initial homepage code excludes the animation engine, quick-view implementation and full blog article text. Article summaries are passed from the server; full articles remain server-rendered on their own routes.
- Store subscriptions select stable references/primitives. Memoized product cards and the catalog avoid unrelated redraws. Toast-only changes no longer serialize the entire catalog into local storage.
- Maps instantiate only after the visitor selects **Load interactive map**. A reserved map area, address and directions links are always present.
- Loading boundaries are scoped to products, admin and contact. The homepage renders directly. Loading areas reserve enough space to avoid briefly revealing and shifting the footer.
- Existing JPEG photographs were resized without cropping and recompressed. The cement source fell from 2,900,137 to 234,709 bytes. Responsive Next Image processing remains enabled.

## Local measurement before the blue construction-scene update

Chrome, new browser context for each viewport, browser cache disabled, a 100 ms network latency, approximately 1.6 Mbps download throughput, and 4× CPU throttling. Metrics were observed for three seconds after the page load event. Both measurements used the same script and settings. Next's server image cache was available. Initial script counts include viewport-triggered prefetch requests.

| Metric                        | Mobile 375px, before | Mobile, after | Desktop 1440px, before | Desktop, after |
| ----------------------------- | -------------------: | ------------: | ---------------------: | -------------: |
| Largest Contentful Paint      |               3.53 s |        3.19 s |                 4.24 s |         3.16 s |
| Cumulative Layout Shift       |                0.314 |             0 |                  0.253 |              0 |
| Encoded JavaScript body bytes |              220,914 |       178,496 |                237,569 |        195,313 |
| Encoded resource body bytes   |              292,795 |       223,778 |                591,714 |        402,414 |

Initial JavaScript body bytes decreased by approximately 19% on mobile and 18% on desktop. The observed largest-content paint improved by approximately 10% and 25%, respectively. The earlier intermediate redesign reduced bytes and layout shift but did not improve largest-content paint; tracing identified the global loading boundary, which was then removed from the homepage.

These are single local samples, not field Core Web Vitals, Lighthouse scores or statistical guarantees. They exclude document bytes from the resource-body totals and are sensitive to hardware, server image caches and prefetch scheduling. Real hosting, network conditions, compression/CDN configuration, populated browser storage and Google Maps loading need their own measurements before production launch.

Run `node scripts/measure-performance.mjs <label>` against a running production server at `http://localhost:3001`, or set `BASE_URL` to its origin. The script uses installed Chrome on Windows, or Playwright Chromium on other platforms, and writes `.qa/performance-<label>.json` and screenshots. Captured baseline and final results are in the ignored `.qa/performance-before.json` and `.qa/performance-after-final.json`. Playwright covers keyboard material selection, the offer illustration, product quick views, reduced motion, deferred maps and existing purchasing workflows. Responsive checks include 320, 375, 768, 1024 and 1440 pixels.
