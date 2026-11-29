import type { Product } from "./types";
import { categories } from "./products";
import { translate } from "./i18n";
import { normalizeDigits } from "./locale";

const indexes = new WeakMap<Product, string>();
const categoryNames = new Map(
  categories.map((category) => [category.slug, category.name]),
);
const normalize = (text: string) => normalizeDigits(text).toLocaleLowerCase();

/** Build bilingual indexes only when needed, and reuse them while products are unchanged. */
export function productMatcher(query: string): (product: Product) => boolean {
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  if (!words.length) return () => true;
  return (product) => {
    let index = indexes.get(product);
    if (!index) {
      const fields = [
        (
          {
            steel: "rods rebar sariya chad iron सरिया फलाम",
            cement: "siment cement सिमेन्ट",
            pipes: "pipe paip plumbing पाइप",
            tanks: "tanki water storage पानी ट्यांकी",
            roofing: "jasta roofing sheets जस्ता",
          } as Record<string, string>
        )[product.category] || "",
        product.name,
        product.brand,
        product.description,
        product.unit,
        product.nameNe || "",
        ...(product.aliases || []),
        categoryNames.get(product.category) || product.category,
        ...product.variants,
      ];
      index = normalize(
        fields.flatMap((field) => [field, translate(field, "ne")]).join(" "),
      );
      indexes.set(product, index);
    }
    return words.every((word) => index.includes(word));
  };
}
