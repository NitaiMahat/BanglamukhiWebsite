import {
  apiError,
  mutationOrigin,
  readJson,
  requireStaff,
} from "@/lib/backend";
import { InputError, amount, textField } from "@/lib/business-domain";
import { products, categories } from "@/lib/products";
export async function GET() {
  try {
    const { db } = await requireStaff(true);
    const { data, error } = await db
      .from("products")
      .select("*")
      .order("name")
      .limit(1000);
    if (error) throw error;
    return Response.json(
      { products: data },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    return apiError(e);
  }
}
export async function POST(request: Request) {
  try {
    mutationOrigin(request);
    const { db, staff } = await requireStaff(true);
    const b = await readJson(request, 50000);
    if (b.action === "import_examples") {
      const cats = await db.from("product_categories").upsert(
        categories.map((c) => ({ slug: c.slug, name: c.name })),
        { onConflict: "slug", ignoreDuplicates: true },
      );
      if (cats.error) throw cats.error;
      const drafts = await db.from("products").upsert(
        products.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          category: p.category,
          description: p.description,
          specifications: p.specifications,
          unit: p.unit,
          image: p.image,
          publication_status: "draft",
          pricing_mode: "request",
          availability: "contact",
        })),
        { onConflict: "id", ignoreDuplicates: true },
      );
      if (drafts.error) throw drafts.error;
      // Example variants are copied only for newly created or empty records.
      const variants = await db.from("product_variants").upsert(
        products.flatMap((p) =>
          p.variants.map((name) => ({ product_id: p.id, name })),
        ),
        { onConflict: "product_id,name", ignoreDuplicates: true },
      );
      if (variants.error) throw variants.error;
      return Response.json({ ok: true });
    }
    const id = textField(b.id, 100, "product identifier", 1),
      slug = textField(b.slug, 150, "product URL", 1);
    if (!/^[a-z0-9-]+$/.test(slug) || !/^[a-zA-Z0-9_-]+$/.test(id))
      throw new InputError(
        "Use letters, numbers and hyphens for product identifiers.",
      );
    const publication = ["draft", "published", "archived"].includes(
      b.publication_status,
    )
      ? b.publication_status
      : "draft";
    if (publication === "published" && b.confirmed !== true)
      throw new InputError("Confirm the product details before publishing.");
    const mode = ["verified", "request", "bulk", "unavailable"].includes(
      b.pricing_mode,
    )
      ? b.pricing_mode
      : "request";
    if (
      mode === "verified" &&
      (b.verified_price === "" ||
        b.verified_price === null ||
        b.verified_price === undefined)
    )
      throw new InputError(
        "Enter the verified price before publishing a public price.",
      );
    const image = textField(
      b.image || "/images/fallback.svg",
      250,
      "product image",
    );
    if (
      !/^\/images\/[a-zA-Z0-9/_-]+\.(jpg|jpeg|png|webp|svg)$/.test(image) ||
      image.includes("..")
    )
      throw new InputError("Choose an existing local /images/ asset.");
    const update = {
      id,
      slug,
      name: textField(b.name, 200, "product name", 2),
      name_ne: textField(b.name_ne || "", 200, "Nepali name"),
      brand: textField(b.brand || "", 100, "brand"),
      category: b.category ? textField(b.category, 100, "category") : null,
      unit: textField(b.unit, 25, "unit", 1),
      description: textField(b.description || "", 4000, "description"),
      image,
      publication_status: publication,
      availability: ["contact", "available", "unavailable"].includes(
        b.availability,
      )
        ? b.availability
        : "contact",
      pricing_mode: mode,
      verified_price:
        mode === "verified"
          ? amount(Number(b.verified_price), "verified price", 10000000)
          : null,
      price_verified_at: mode === "verified" ? new Date().toISOString() : null,
      aliases: textField(b.aliases || "", 1000, "search aliases")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      updated_at: new Date().toISOString(),
    };
    const { error } = await db
      .from("products")
      .upsert(update, { onConflict: "id" });
    if (error) throw error;
    await db
      .from("activity_logs")
      .insert({ actor: staff.user_id, action: "product_updated" });
    return Response.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
