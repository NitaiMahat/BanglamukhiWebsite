"use client";
import { useEffect, useState } from "react";
import { useTranslation } from "@/lib/use-translation";
import { categories } from "@/lib/products";
import { staffRequest } from "./staff-dashboard";
type CatalogRecord = {
  id: string;
  slug: string;
  name: string;
  name_ne: string;
  brand: string;
  category: string;
  unit: string;
  description: string;
  image: string;
  publication_status: string;
  availability: string;
  pricing_mode: string;
  verified_price: number | null;
  aliases: string[];
};
export function StaffCatalog() {
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [records, setRecords] = useState<CatalogRecord[]>([]),
    [selected, setSelected] = useState<CatalogRecord | null>(null),
    [search, setSearch] = useState(""),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  async function load() {
    const data = await staffRequest("/api/staff/catalog");
    setRecords(data.products);
  }
  useEffect(() => {
    staffRequest("/api/staff/catalog")
      .then((v) => setRecords(v.products))
      .catch((e) => setError(e.message));
  }, []);
  const blank: CatalogRecord = {
    id: "",
    slug: "",
    name: "",
    name_ne: "",
    brand: "",
    category: "",
    unit: "pieces",
    description: "",
    image: "/images/fallback.svg",
    publication_status: "draft",
    availability: "contact",
    pricing_mode: "request",
    verified_price: null,
    aliases: [],
  };
  return (
    <section>
      <h2>{t("Verified public catalog", "पुष्टि गरिएको सार्वजनिक सामग्री सूची")}</h2>
      <p>
        {t(
          "Examples import as private drafts without prices or stock promises. Review each record before publishing. Public pages use published records once the backend is connected.",
          "नमुनाहरू मूल्य र मौज्दातको दाबीविना गोप्य मस्यौदामा आउँछन्। सार्वजनिक गर्नुअघि प्रत्येक विवरण जाँच्नुहोस्। ब्याकएन्ड जोडेपछि प्रकाशित सामग्री मात्र सार्वजनिक हुन्छन्।",
        )}
      </p>
      <div className="list-actions">
        <button
          className="btn btn-outline"
          onClick={async () => {
            try {
              await staffRequest("/api/staff/catalog", {
                action: "import_examples",
              });
              await load();
            } catch (e) {
              setError(e instanceof Error ? e.message : "Import failed.");
            }
          }}
        >
          {t("Import examples as drafts", "नमुनालाई मस्यौदामा ल्याउनुहोस्")}
        </button>
        <button
          className="btn"
          onClick={() =>
            setSelected({ ...blank, id: `material-${crypto.randomUUID()}` })
          }
        >
          {t("Add material", "सामग्री थप्नुहोस्")}
        </button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="catalog-management">
        <div>
          <label className="field">
            {t("Search materials", "सामग्री खोज्नुहोस्")}
            <input value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          {records
            .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
            .map((p) => (
              <button
                className="catalog-record"
                key={p.id}
                onClick={() => {
                  setSelected(p);
                  setSaved(false);
                }}
              >
                <strong>{p.name}</strong>
                <small>
                  {p.publication_status} · {p.pricing_mode}
                </small>
              </button>
            ))}
        </div>
        {selected && (
          <form
            className="business-form"
            key={selected.id}
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              setSaved(false);
              const f = new FormData(e.currentTarget);
              try {
                await staffRequest("/api/staff/catalog", {
                  ...Object.fromEntries(f.entries()),
                  confirmed: f.get("confirmed") === "on",
                });
                await load();
                setSaved(true);
              } catch (e) {
                setError(e instanceof Error ? e.message : "Unable to save.");
              }
            }}
          >
            <input type="hidden" name="id" value={selected.id} />
            <div className="form-grid">
              {[
                ["name", t("English name", "अङ्ग्रेजी नाम")],
                ["name_ne", t("Nepali name", "नेपाली नाम")],
                ["slug", t("URL slug", "URL नाम")],
                ["brand", t("Brand", "ब्रान्ड")],
                ["unit", t("Unit", "एकाइ")],
                ["image", t("Local image path", "स्थानीय तस्वीरको पथ")],
              ].map(([key, label]) => (
                <label className="field" key={key}>
                  {label}
                  <input
                    name={key}
                    required={["name", "slug", "unit"].includes(key)}
                    defaultValue={String(
                      selected[key as keyof CatalogRecord] || "",
                    )}
                  />
                </label>
              ))}
            </div>
            <label className="field">
              {t("Category", "वर्ग")}
              <select name="category" defaultValue={selected.category || ""}>
                <option value="">{t("Uncategorized", "वर्ग तोकिएको छैन")}</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              {t("Description", "विवरण")}
              <textarea
                name="description"
                defaultValue={selected.description}
              />
            </label>
            <label className="field">
              {t(
                "Search aliases, comma separated",
                "खोज्ने अन्य नाम, अल्पविरामले छुट्याउनुहोस्",
              )}
              <input
                name="aliases"
                defaultValue={selected.aliases.join(", ")}
              />
            </label>
            <div className="form-grid">
              <label className="field">
                {t("Publication", "प्रकाशन")}
                <select
                  name="publication_status"
                  defaultValue={selected.publication_status}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
              <label className="field">
                {t("Availability", "उपलब्धता")}
                <select
                  name="availability"
                  defaultValue={selected.availability}
                >
                  <option value="contact">Contact for availability</option>
                  <option value="available">Verified available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </label>
              <label className="field">
                {t("Pricing mode", "मूल्य देखाउने तरिका")}
                <select
                  name="pricing_mode"
                  defaultValue={selected.pricing_mode}
                >
                  <option value="request">Request current price</option>
                  <option value="bulk">Request bulk quotation</option>
                  <option value="unavailable">
                    Price temporarily unavailable
                  </option>
                  <option value="verified">Public verified price</option>
                </select>
              </label>
              <label className="field">
                {t("Verified price (NPR)", "पुष्टि भएको मूल्य (रु.)")}
                <input
                  type="number"
                  min="0"
                  max="10000000"
                  step="0.01"
                  name="verified_price"
                  defaultValue={selected.verified_price ?? ""}
                />
              </label>
            </div>
            <label className="check-label">
              <input type="checkbox" name="confirmed" />
              {t(
                "I confirmed these product details and any public price or availability.",
                "मैले सामग्रीको विवरण, सार्वजनिक मूल्य र उपलब्धता पुष्टि गरेको छु।",
              )}
            </label>
            <button className="btn">
              {t("Save material", "सामग्री सुरक्षित गर्नुहोस्")}
            </button>
            {saved && (
              <p role="status">
                {t(
                  "Saved. Reload the public site to see publication changes.",
                  "सुरक्षित भयो। परिवर्तन हेर्न सार्वजनिक साइट फेरि खोल्नुहोस्।",
                )}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
