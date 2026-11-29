import "server-only";
import { backendConfigured, serviceDB } from "./backend";
import { defaultBusinessSettings } from "./business-settings";
import { products as examples } from "./products";
import type { Product } from "./types";
import { cache } from "react";
import { connection } from "next/server";
export const getPublicBusiness = cache(async function getPublicBusiness() {
  if (!backendConfigured())
    return {
      settings: defaultBusinessSettings,
      products: examples,
      connected: false,
    };
  // Supabase handles fetch errors internally; exclude this lookup from
  // prerendering before its fetch can swallow Next's dynamic-render signal.
  await connection();
  const db = serviceDB();
  const [settings, catalog] = await Promise.all([
    db
      .from("business_settings")
      .select("public_settings")
      .eq("id", true)
      .single(),
    db
      .from("products")
      .select("*,variants:product_variants(name)")
      .eq("publication_status", "published")
      .order("name")
      .limit(1000),
  ]);
  if (settings.error || catalog.error) {
    console.error("public_configuration_unavailable");
    return {
      settings: defaultBusinessSettings,
      products: [] as Product[],
      connected: false,
    };
  }
  const products: Product[] = (catalog.data || []).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    nameNe: p.name_ne || undefined,
    brand: p.brand,
    category: p.category || "hardware",
    image: p.image,
    price: Number(p.verified_price || 0),
    unit: p.unit,
    variants: p.variants.length
      ? p.variants.map((v: { name: string }) => v.name)
      : ["Confirm specification"],
    specifications: p.specifications,
    stock: p.availability === "unavailable" ? 0 : 1,
    updated: p.price_verified_at || p.updated_at,
    description: p.description,
    pricingMode: p.pricing_mode,
    priceVerified: p.pricing_mode === "verified" && p.verified_price !== null,
    availability: p.availability,
    publicationStatus: p.publication_status,
    aliases: p.aliases,
  }));
  return {
    settings: { ...defaultBusinessSettings, ...settings.data.public_settings },
    products,
    connected: true,
  };
});
