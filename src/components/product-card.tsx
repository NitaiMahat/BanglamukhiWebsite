"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { productHref } from "@/lib/links";
import { Plus, BadgeCheck, ScanLine, Check } from "lucide-react";
import { memo, lazy, Suspense, useState } from "react";

import type { Product } from "@/lib/types";
import { addToBasket, useStoreSelector } from "@/lib/store";
import { ProductPhoto } from "./product-photo";
import { verifiedPrice, priceLabel } from "@/lib/public-pricing";
const QuickView = lazy(() => import("./product-quick-view"));
export const ProductCard = memo(function ProductCard({
  product,
}: {
  product: Product;
}) {
  const { tr, money } = useTranslation();
  const p = product;
  const [quickOpen, setQuickOpen] = useState(false);
  const inList = useStoreSelector((s) =>
    s.basket.some((item) => item.productId === p.id),
  );
  return (
    <article className="product-card">
      <div className="product-visual">
        <Link href={productHref(p)} className="product-card-photo">
          <ProductPhoto
            product={p}
            label
            sizes="(max-width: 650px) 45vw, (max-width: 1000px) 30vw, 300px"
          />
          <span className="product-badge">
            {tr(verifiedPrice(p) ? "Verified price" : "Ask about this item")}
          </span>
        </Link>
        <button
          className="quick-view-button"
          aria-label={tr("Quick view {v0}", { v0: p.name })}
          onClick={() => setQuickOpen(true)}
        >
          <ScanLine size={17} aria-hidden="true" />
          <span>{tr("Quick view")}</span>
        </button>
      </div>
      <div className="product-card-body">
        <span className="brand-label">{tr(p.brand)}</span>
        <Link href={productHref(p)}>
          <h3>{tr(p.name)}</h3>
        </Link>
        <span className="product-size">{tr(p.variants[0])}</span>
        <div className="product-price">
          <strong>
            {verifiedPrice(p) ? tr(money(p.price)) : tr(priceLabel(p))}
          </strong>
          {verifiedPrice(p) && <span>/ {tr(p.unit)}</span>}
        </div>
        <div className="product-card-bottom">
          <span
            className={
              p.availability === "available"
                ? "in-stock"
                : "availability-contact"
            }
          >
            <BadgeCheck size={13} aria-hidden="true" />
            {tr(
              p.availability === "available"
                ? "Availability confirmed"
                : "Contact for availability",
            )}
          </span>
          <button
            className="add-btn"
            aria-label={tr("Add {v0} to my list", { v0: p.name })}
            disabled={p.availability === "unavailable"}
            onClick={() => addToBasket(p)}
          >
            {inList ? (
              <Check size={18} aria-hidden="true" />
            ) : (
              <Plus size={18} aria-hidden="true" />
            )}
            <span>{tr(inList ? "Add more" : "Add to list")}</span>
          </button>
        </div>
      </div>
      {quickOpen && (
        <Suspense
          fallback={
            <p role="status" className="quick-view-loading">
              {tr("Opening material details…")}
            </p>
          }
        >
          <QuickView product={p} onClose={() => setQuickOpen(false)} />
        </Suspense>
      )}
    </article>
  );
});
