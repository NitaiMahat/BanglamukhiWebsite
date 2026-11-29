import type { Product } from "./types";
export const productHref = (p: Product) =>
  `/products/${p.id.startsWith("custom-") && !p.publicationStatus ? "demo/" : ""}${p.slug}`;
