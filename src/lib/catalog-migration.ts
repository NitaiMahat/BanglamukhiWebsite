import { products, categories } from "./products";
import type { Product } from "./types";
import { sampleImageFor } from "./product-images";
export const CATALOG_VERSION = 4;
export function migrateCatalog(
  savedProducts: Product[],
  version: number | undefined,
): Product[] {
  if ((version ?? 1) >= CATALOG_VERSION) return savedProducts;
  const savedIds = new Set(savedProducts.map((p) => p.id));
  const expanded =
    (version ?? 1) < 2
      ? [
          ...savedProducts,
          ...products.filter(
            (p) => p.id.startsWith("catalog-") && !savedIds.has(p.id),
          ),
        ]
      : savedProducts;
  return expanded.map((saved) => {
    const current = products.find((p) => p.id === saved.id);
    const legacyImage = categories.find(
      (c) => c.slug === saved.category,
    )?.image;
    const previousSample = sampleImageFor(saved.id)?.legacySrc;
    if (
      !current ||
      (saved.image !== legacyImage && saved.image !== previousSample)
    )
      return saved;
    return {
      ...saved,
      image: current.image,
      description: saved.description.replace(
        "Original category illustration; not a product photograph.",
        "Product-type sample image; exact brand, size and finish may differ.",
      ),
    };
  });
}
