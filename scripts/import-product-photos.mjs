import fs from "node:fs";
import sharp from "sharp";

// Run against a reviewed source list; this importer never generates images.
const planPath = process.argv[2] || "src/data/product-photo-sources.json";
const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
const manifestPath = ".qa/imported-product-photos.json";
const imported = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  : {};
fs.mkdirSync("public/images/products", { recursive: true });
let next = 0;
async function download(item) {
  if (imported[item.key]) return;
  for (const candidate of item.candidates) {
    try {
      const response = await fetch(candidate.url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; BangalamukhiCatalogDemo/1.0)",
          Accept: "image/avif,image/webp,image/png,image/jpeg,*/*;q=0.5",
        },
        signal: AbortSignal.timeout(22000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const input = Buffer.from(await response.arrayBuffer());
      const src = `/images/products/${item.key}-photo.webp`;
      const meta = await sharp(input).metadata();
      if ((meta.width || 0) < 120 || (meta.height || 0) < 100)
        throw new Error("Image too small");
      await sharp(input)
        .rotate()
        .resize(1000, 800, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(`public${src}`);
      imported[item.key] = {
        key: item.key,
        src,
        alt: item.alt,
        ...candidate,
        changes:
          "Resized and re-encoded to WebP; no generated or redrawn content.",
      };
      fs.writeFileSync(manifestPath, JSON.stringify(imported, null, 2));
      console.log(`${item.key}: saved (${meta.width}×${meta.height})`);
      return;
    } catch (error) {
      console.log(
        `${item.key}: ${new URL(candidate.url).hostname} ${error.message}`,
      );
    }
  }
  console.log(`${item.key}: NEEDS SOURCE`);
}
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (next < plan.length) await download(plan[next++]);
  }),
);
console.log(`Imported ${Object.keys(imported).length} real product images.`);
