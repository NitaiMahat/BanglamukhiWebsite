# Real product reference images

All 88 catalog products now use real images sourced from manufacturer pages, retailer product listings or credited Wikimedia photographs. The catalog uses 68 distinct references. Related sizes can share a product-family image. No generated or drawn product images remain.

Branded cement bags have separate images for Shivam, Hongshi, Arghakhanchi, Sarbottam and Sona/Sonashree. PVC, CPVC, PPR and HDPE pipes, individual fittings, steel/plastic tanks and tools use their relevant item types. Some reference images show a different brand or size; the visible "Sample photo" label and detail-page note require confirmation before ordering. A service reference photograph does not represent shop staff or its own project.

## Files and sources

- `src/data/product-images.json`: product IDs, local files, item descriptions and source keys. Legacy paths support upgrades of saved demos.
- `src/data/product-image-credits.json`: source pages, publisher/creator credits, rights information and changes. The public `/image-credits` page contains each reference with an anchor linked from product details.
- `src/data/product-photo-sources.json`: reviewed URLs for imported replacements. `scripts/import-product-photos.mjs` downloads these references and optimizes them with Sharp when explicitly run; normal setup and runtime make no source requests.
- `public/images/products/`: locally stored WebP product images and `ATTRIBUTION.txt`. Existing project photographs are also referenced from `public/images/`.

Only images explicitly identified as Creative Commons have an asserted open license. Manufacturer and retailer references retain their publishers' rights; review production reuse permissions before commercial publication. The two cropped references isolate the relevant Sona PPC bag and Panchakanya tank. All other imported replacements are only resized/re-encoded; none are generated or redrawn.

## Loading and replacing photos

`ProductPhoto` supplies consistent sources and alternative text on cards, detail pages, quick views and hero previews. Images use contain sizing to preserve fittings and pipe ends. Next Image delivers responsive formats and lazy loading; the primary detail photo loads eagerly. Missing files display the local fallback, and switching sources recovers normal loading.

To replace a reference with an actual stock photo, save an owned or appropriately licensed local image and update the product's `image` field in the data layer or admin editor. Custom images take precedence over sample metadata and do not inherit another source's credit. Production catalog records should store their own alt text and rights metadata.

Catalog version 4 upgrades version 1/2 category defaults and version 3 product illustrations. It preserves custom images, edited prices/stock, deleted products, baskets and quotations. It does not restore deleted products from an already expanded catalog.

## Validation

Unit checks cover all 88 real-image mappings, local files, distinct fitting/tank types and version 2/3 migration behavior. Browser checks request all 68 image files, check descriptions and sample labels, follow credits, exercise an image failure and recovery, preserve an existing basket, and check 320, 375, 768, 1024 and 1440px layouts.
