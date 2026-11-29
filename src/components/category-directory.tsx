"use client";
import { useTranslation } from "@/lib/use-translation";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { categories } from "@/lib/products";
import { categoryGroups } from "@/lib/expanded-catalog";
import { useCatalogProducts } from "./business-provider";
import { CategoryCard } from "./category-card";
import { Empty } from "./ui";
import { matchesSearch, translate } from "@/lib/i18n";
export function CategoryDirectory() {
  const { tr } = useTranslation();
  const products = useCatalogProducts();
  const [query, setQuery] = useState(""),
    [group, setGroup] = useState("");
  const matches = categories.filter(
    (c) =>
      (!group || c.group === group) &&
      (!query.trim() ||
        matchesSearch(
          `${c.name} ${translate(c.name, "ne")} ${c.text} ${translate(c.text, "ne")}`,
          query,
        )),
  );
  return (
    <div className="container category-directory">
      <div className="category-directory-toolbar">
        <div className="catalog-search">
          <Search size={19} />
          <input
            aria-label={tr("Search categories")}
            placeholder={tr(
              "Find a category, such as bricks, paints or pumps…",
            )}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              className="icon-btn"
              aria-label={tr("Clear category search")}
              onClick={() => setQuery("")}
            >
              <X size={17} />
            </button>
          )}
        </div>
        <label className="field">
          {tr("Browse by department")}
          <select
            aria-label={tr("Category department")}
            value={group}
            onChange={(e) => setGroup(e.target.value)}
          >
            <option value="">{tr("All departments")}</option>
            {categoryGroups.map((g) => (
              <option key={g} value={g}>
                {tr(g)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="category-directory-summary">
        <span aria-live="polite">
          {tr(matches.length)}{" "}
          {tr(matches.length === 1 ? "category" : "categories")} ·{tr(" ")}
          {tr(products.length)} {tr(" demo product examples")}
        </span>
        <p>
          {tr(
            "New categories contain illustrative products and original category graphics. Confirm sourcing and availability with Rabi Mahat.",
          )}
        </p>
      </div>
      {matches.length ? (
        categoryGroups.map((g) => {
          const list = matches.filter((c) => c.group === g);
          return list.length ? (
            <section className="category-department" key={g}>
              <div className="section-heading">
                <h2>{tr(g)}</h2>
                <span>
                  {tr(list.length)} {tr(" categories")}
                </span>
              </div>
              <div className="category-grid">
                {list.map((c) => (
                  <CategoryCard
                    key={c.slug}
                    category={c}
                    count={products.filter((p) => p.category === c.slug).length}
                  />
                ))}
              </div>
            </section>
          ) : null;
        })
      ) : (
        <Empty title={tr("No matching categories")}>
          <p>{tr("Try another search or browse all departments.")}</p>
          <button
            className="btn"
            onClick={() => {
              setQuery("");
              setGroup("");
            }}
          >
            {tr("Show all categories")}
          </button>
        </Empty>
      )}
    </div>
  );
}
