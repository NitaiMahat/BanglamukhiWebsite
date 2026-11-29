"use client";
import { useState } from "react";
import Link from "@/components/site-link";
import { ClipboardList, Plus, Trash2 } from "lucide-react";
import { useStore, setQuantity, removeItem, clearBasket } from "@/lib/store";
import { useTranslation } from "@/lib/use-translation";
import {
  useMaterialDraft,
  updateMaterialDraft,
  clearMaterialDraft,
  addCustomMaterials,
} from "@/lib/material-draft";
import { materialUnits, type MaterialItem } from "@/lib/business-domain";
import { InquiryForm } from "./inquiry-form";
import { useCatalogProducts } from "./business-provider";
export function MaterialList() {
  const { basket } = useStore();
  const products = useCatalogProducts();
  const draft = useMaterialDraft();
  const { language, tr } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [custom, setCustom] = useState(false);
  const selected: MaterialItem[] = basket.flatMap((b) => {
    const p = products.find((p) => p.id === b.productId);
    return p
      ? [
          {
            productId: p.id,
            name: p.name,
            quantity: b.quantity,
            unit: p.unit,
            specification: [
              b.variant,
              draft.specifications[`${b.productId}:${b.variant}`],
            ]
              .filter(Boolean)
              .join(" · "),
          },
        ]
      : [];
  });
  return (
    <div className="container section material-list-layout">
      <section className="material-list-panel">
        <span className="eyebrow">
          {t("YOUR PROJECT, ONE LIST", "तपाईंको काम, एउटै सूची")}
        </span>
        <h1>
          <ClipboardList size={30} />
          {t("Your material list", "तपाईंको सामग्री सूची")}
        </h1>
        <p>
          {t(
            "Add materials, describe what you need, or upload your builder’s list. Quantities can be confirmed together.",
            "सामग्री थप्नुहोस्, आवश्यकता लेख्नुहोस् वा मिस्त्रीको सूची राख्नुहोस्। परिमाण पछि पुष्टि गर्न सकिन्छ।",
          )}
        </p>
        {!basket.length && !draft.items.length && (
          <div className="empty-list">
            <h2>
              {t(
                "A photo is a good place to start.",
                "सुरु गर्न एउटा फोटो भए पुग्छ।",
              )}
            </h2>
            <p>
              {t(
                "You can request a quotation even with an empty list. Use the form to describe your requirements or attach a document.",
                "सूची खाली भए पनि विवरण वा फाइल पठाएर मूल्य सोध्न सक्नुहुन्छ।",
              )}
            </p>
          </div>
        )}
        {basket.map((b) => {
          const p = products.find((p) => p.id === b.productId);
          if (!p) return null;
          const id = `${b.productId}:${b.variant}`;
          return (
            <article className="material-row" key={id}>
              <div>
                <h3>{tr(p.name)}</h3>
                <p>
                  {tr(b.variant)} · {tr(p.unit)}
                </p>
                <label className="field">
                  {t("Specification note", "सामग्रीको विवरण")}
                  <input
                    maxLength={300}
                    value={draft.specifications[id] || ""}
                    onChange={(e) =>
                      updateMaterialDraft({
                        specifications: {
                          ...draft.specifications,
                          [id]: e.target.value,
                        },
                      })
                    }
                  />
                </label>
              </div>
              <label className="field">
                {t("Quantity", "परिमाण")}
                <input
                  aria-label={`${t("Quantity for", "परिमाण")} ${tr(p.name)}`}
                  type="number"
                  min="0.001"
                  max="100000"
                  step="any"
                  value={b.quantity}
                  onChange={(e) =>
                    setQuantity(b.productId, b.variant, Number(e.target.value))
                  }
                />
              </label>
              <button
                className="icon-btn"
                aria-label={`${t("Remove", "हटाउनुहोस्")} ${tr(p.name)}`}
                onClick={() => removeItem(b.productId, b.variant)}
              >
                <Trash2 size={18} />
              </button>
            </article>
          );
        })}
        {draft.items.map((item, index) => (
          <article className="material-row" key={index}>
            <div>
              <h3>{item.name}</h3>
              <p>{item.specification}</p>
              <label className="field">
                {t(
                  "Quantity (leave blank if unsure)",
                  "परिमाण (थाहा नभए खाली राख्नुहोस्)",
                )}
                <input
                  type="number"
                  min="0.001"
                  step="any"
                  value={item.quantity ?? ""}
                  onChange={(e) =>
                    updateMaterialDraft({
                      items: draft.items.map((v, i) =>
                        i === index
                          ? {
                              ...v,
                              quantity: e.target.value
                                ? Number(e.target.value)
                                : null,
                            }
                          : v,
                      ),
                    })
                  }
                />
              </label>
            </div>
            <span>{item.unit}</span>
            <button
              className="icon-btn"
              aria-label={`${t("Remove", "हटाउनुहोस्")} ${item.name}`}
              onClick={() =>
                updateMaterialDraft({
                  items: draft.items.filter((_, i) => i !== index),
                })
              }
            >
              <Trash2 size={18} />
            </button>
          </article>
        ))}
        <div className="list-actions">
          <Link className="btn btn-outline" href="/products">
            {t("Browse materials", "सामग्री हेर्नुहोस्")}
          </Link>
          <button className="text-link" onClick={() => setCustom(!custom)}>
            <Plus size={17} />
            {t("I cannot find my material", "चाहिएको सामग्री भेटिएन")}
          </button>
        </div>
        {custom && (
          <form
            className="business-form custom-material"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              addCustomMaterials([
                {
                  name: String(f.get("material")),
                  quantity: f.get("quantity")
                    ? Number(f.get("quantity"))
                    : null,
                  unit: String(f.get("unit")),
                  specification: String(f.get("specification")),
                },
              ]);
              e.currentTarget.reset();
              setCustom(false);
            }}
          >
            <label className="field">
              {t("Material name or description", "सामग्रीको नाम वा विवरण")}
              <input name="material" required maxLength={200} />
            </label>
            <div className="form-grid">
              <label className="field">
                {t("Quantity (optional)", "परिमाण (वैकल्पिक)")}
                <input
                  name="quantity"
                  type="number"
                  min="0.001"
                  max="100000"
                  step="any"
                />
              </label>
              <label className="field">
                {t("Unit", "एकाइ")}
                <select name="unit">
                  {materialUnits.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              {t("Size or other details", "साइज वा थप विवरण")}
              <input name="specification" maxLength={500} />
            </label>
            <button className="btn">{t("Add to list", "सूचीमा थप्नुहोस्")}</button>
          </form>
        )}
        <p className="fine-print">
          {t(
            "Your material draft is saved on this device. Names and phone numbers are not saved as a local draft. Confirm purchases directly with the shop.",
            "सामग्रीको मस्यौदा यही उपकरणमा रहन्छ। नाम र फोन स्थानीय मस्यौदामा राखिँदैन। खरिद पसलसँग पुष्टि गर्नुहोस्।",
          )}
        </p>
        <Link className="text-link" href="/requests">
          {t(
            "Already submitted? Check your request",
            "पहिले पठाइसक्नुभयो? अनुरोध हेर्नुहोस्",
          )}
        </Link>
      </section>
      <InquiryForm
        items={[...selected, ...draft.items]}
        kind="multiple"
        requirements={draft.requirements}
        onRequirementsChange={(v) => updateMaterialDraft({ requirements: v })}
        onSuccess={() => {
          clearBasket();
          clearMaterialDraft();
        }}
      />
    </div>
  );
}
