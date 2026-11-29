import "server-only";
import { products } from "./products";
import type { Margin, QuoteLine } from "./types";
export const marginStore = new Map<string, Margin>(
  products.map((p) => [
    p.id,
    {
      cost: Math.round(p.price * 0.83 * 100) / 100,
      minimum: Math.round(p.price * 0.92 * 100) / 100,
    },
  ]),
);
export function marginFloor(lines: QuoteLine[]) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 200)
    throw new Error("A valid material list is required.");
  return lines.reduce((sum, l) => {
    const margin = marginStore.get(l.productId);
    if (!margin)
      throw new Error(
        `Configure a minimum price for ${l.name} before approving.`,
      );
    if (!Number.isFinite(l.quantity) || l.quantity <= 0 || l.quantity > 100000)
      throw new Error("Invalid quantity.");
    return sum + margin.minimum * l.quantity;
  }, 0);
}
