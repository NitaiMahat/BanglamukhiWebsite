"use client";
import { useTranslation } from "@/lib/use-translation";

import { useState, useEffect, useRef } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useCatalogProducts } from "./business-provider";
import { trackBusinessEvent } from "@/lib/conversion-tracking";
import { categories } from "@/lib/products";

import { ProductCard } from "./product-card";
import { Empty } from "./ui";
import Link from "@/components/site-link";
import { matchesSearch, translate } from "@/lib/i18n";
import { productMatcher } from "@/lib/catalog-search";
export function Catalog({
  category = "",
  query = "",
}: {
  category?: string;
  query?: string;
}) {
  const { tr, money, language } = useTranslation();
  const products = useCatalogProducts();
  const [q, setQ] = useState(query),
    [cat, setCat] = useState(category),
    [brand, setBrand] = useState(""),
    [min, setMin] = useState(0),
    [max, setMax] = useState(Infinity),
    [sort, setSort] = useState("featured"),
    [drawer, setDrawer] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [specification, setSpecification] = useState("");
  useEffect(() => {
    if (!q.trim()) return;
    const timer = setTimeout(() => trackBusinessEvent("product_searched"), 800);
    return () => clearTimeout(timer);
  }, [q]);
  const drawerRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [pageWindow, setPageWindow] = useState({ key: "", size: 24 });
  useEffect(() => {
    if (!drawer) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawer(false);
        return;
      }
      if (event.key !== "Tab") return;
      const fields = Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          "button,input,select",
        ) || [],
      ).filter((el) => !el.hasAttribute("disabled"));
      const first = fields[0],
        last = fields[fields.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [drawer]);
  const maxPrice = Math.max(60000, ...products.map((p) => p.price));
  const matchesQuery = productMatcher(q);
  const result = products
    .filter(
      (p) =>
        (!cat || p.category === cat) &&
        (!brand || p.brand === brand) &&
        p.price >= min &&
        p.price <= max &&
        matchesQuery(p) &&
        (!specification || p.variants.includes(specification)),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "name"
            ? tr(a.name).localeCompare(
                tr(b.name),
                language === "ne" ? "ne" : "en",
              )
            : 0,
    );
  const reset = () => {
    setQ("");
    setCat("");
    setBrand("");
    setMin(0);
    setMax(Infinity);
    setSort("featured");
    setCategorySearch("");
    setSpecification("");
  };
  const resultKey = JSON.stringify([
    q,
    cat,
    brand,
    min,
    max,
    sort,
    specification,
  ]);
  const limit = pageWindow.key === resultKey ? pageWindow.size : 24;
  const showMore = () => {
    setPageWindow({ key: resultKey, size: limit + 24 });
    requestAnimationFrame(() => {
      const firstNew =
        gridRef.current?.querySelectorAll<HTMLElement>(".product-card")[limit];
      firstNew
        ?.querySelector<HTMLAnchorElement>("a")
        ?.focus({ preventScroll: true });
      firstNew?.scrollIntoView({ block: "start" });
    });
  };
  const filters = (
    <>
      <div className="filter-title">
        <h2>{tr("Filter materials")}</h2>
        <button className="text-link" onClick={reset}>
          {tr("Reset")}
        </button>
      </div>
      <fieldset>
        <legend>{tr("Category")}</legend>
        <input
          className="category-filter-search"
          aria-label={tr("Find a category filter")}
          placeholder={tr("Find a category…")}
          value={categorySearch}
          onChange={(e) => setCategorySearch(e.target.value)}
        />
        <div className="category-filter-options">
          <label className="check-label">
            <input
              type="radio"
              name="category"
              checked={!cat}
              onChange={() => setCat("")}
            />
            {tr("All materials ")}
            <span>{tr(products.length)}</span>
          </label>
          {categories
            .filter(
              (c) =>
                !categorySearch.trim() ||
                matchesSearch(
                  `${c.name} ${translate(c.name, "ne")}`,
                  categorySearch,
                ),
            )
            .map((c) => (
              <label className="check-label" key={c.slug}>
                <input
                  type="radio"
                  name="category"
                  checked={cat === c.slug}
                  onChange={() => setCat(c.slug)}
                />
                {tr(c.short)}
                <span>
                  {tr(products.filter((p) => p.category === c.slug).length)}
                </span>
              </label>
            ))}
        </div>
        <Link className="text-link category-directory-link" href="/categories">
          {tr("Browse all categories")}
        </Link>
      </fieldset>
      <label className="field">
        {tr("Size / variant")}
        <select
          value={specification}
          onChange={(e) => setSpecification(e.target.value)}
        >
          <option value="">{tr("All specifications")}</option>
          {[
            ...new Set(
              products
                .filter(
                  (p) =>
                    (!cat || p.category === cat) &&
                    (!brand || p.brand === brand),
                )
                .flatMap((p) => p.variants),
            ),
          ].map((v) => (
            <option key={v} value={v}>
              {tr(v)}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        {tr("Brand")}
        <select
          aria-label={tr("Brand")}
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        >
          <option value="">{tr("All brands")}</option>
          {[...new Set(products.map((p) => p.brand))].sort().map((b) => (
            <option key={b} value={b}>
              {tr(b)}
            </option>
          ))}
        </select>
      </label>
      <div hidden={!products.some((p) => p.priceVerified)}>
        <label className="field">
          {tr("Minimum price per unit")}
          <input
            aria-label={tr("Minimum price per unit")}
            type="number"
            min="0"
            max={maxPrice}
            value={min}
            onChange={(e) =>
              setMin(Math.min(maxPrice, Math.max(0, +e.target.value)))
            }
          />
        </label>
        <label className="field">
          {tr("Maximum price per unit")}
          <input
            type="range"
            min="0"
            max={maxPrice}
            step="50"
            value={Math.min(max, maxPrice)}
            onChange={(e) => setMax(+e.target.value)}
          />
          <strong>{tr(money(Math.min(max, maxPrice)))}</strong>
        </label>
      </div>
      <div className="filter-help">
        <h3>{tr("Buying in bulk?")}</h3>
        <p>
          {tr(
            "Send a material list to discuss current prices, specifications and availability.",
          )}
        </p>
      </div>
    </>
  );
  return (
    <div className="container catalog-layout">
      <aside
        ref={drawerRef}
        role={drawer ? "dialog" : undefined}
        aria-modal={drawer ? true : undefined}
        className={`filters ${drawer ? "filter-open" : ""}`}
        aria-label={tr("Product filters")}
      >
        {drawer && (
          <button
            className="icon-btn filter-close"
            aria-label={tr("Close filters")}
            onClick={() => setDrawer(false)}
          >
            <X />
          </button>
        )}
        {filters}
        {drawer && (
          <button className="btn filter-apply" onClick={() => setDrawer(false)}>
            {tr("Show ")}
            {tr(result.length)} {tr(" materials")}
          </button>
        )}
      </aside>
      {drawer && (
        <button
          className="filter-backdrop"
          aria-label={tr("Close filters")}
          onClick={() => setDrawer(false)}
        />
      )}
      <div className="catalog-results">
        <div className="catalog-search">
          <Search size={21} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tr("Search materials or brands…")}
            aria-label={tr("Search catalog")}
          />
          {q && (
            <button
              className="icon-btn"
              aria-label={tr("Clear search")}
              onClick={() => setQ("")}
            >
              <X size={17} />
            </button>
          )}
        </div>
        <div className="catalog-toolbar">
          <span aria-live="polite">
            <b>{tr(result.length)}</b> {tr(" materials found")}
          </span>
          <button
            className="btn btn-outline filter-toggle"
            onClick={() => setDrawer(true)}
          >
            <SlidersHorizontal size={17} />
            {tr("Filters")}
          </button>
          <label className="sort-label">
            {tr("Sort by")}
            <select
              aria-label={tr("Sort products")}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">{tr("Featured")}</option>
              <option
                value="low"
                disabled={!products.some((p) => p.priceVerified)}
              >
                {tr("Price: low to high")}
              </option>
              <option
                value="high"
                disabled={!products.some((p) => p.priceVerified)}
              >
                {tr("Price: high to low")}
              </option>
              <option value="name">{tr("Name: A–Z")}</option>
            </select>
          </label>
        </div>
        <div className="active-filters">
          {cat && (
            <button onClick={() => setCat("")}>
              {tr(categories.find((c) => c.slug === cat)?.short)}
              <X size={13} />
            </button>
          )}
          {brand && (
            <button onClick={() => setBrand("")}>
              {tr(brand)}
              <X size={13} />
            </button>
          )}
        </div>
        {result.length ? (
          <div className="product-grid catalog-grid" ref={gridRef}>
            {result.slice(0, limit).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <Empty title={tr("No matching materials")}>
            <p>{tr("Try another search or adjust your filters.")}</p>
            <button className="btn" onClick={reset}>
              {tr("Clear all filters")}
            </button>
          </Empty>
        )}
        {result.length > 24 && (
          <div className="catalog-pagination">
            <p aria-live="polite">
              {tr("Showing {shown} of {total} materials", {
                shown: Math.min(limit, result.length),
                total: result.length,
              })}
            </p>
            {limit < result.length && (
              <button className="btn btn-outline" onClick={showMore}>
                {tr("Show more materials")}
              </button>
            )}
          </div>
        )}
        <p className="fine-print">
          {tr(
            "All prices, stock levels and specifications are illustrative demo data. Product images are representative. Confirm brand, specification, VAT and delivery with our team.",
          )}
        </p>
      </div>
    </div>
  );
}
