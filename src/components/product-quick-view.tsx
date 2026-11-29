"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { addToBasket } from "@/lib/store";

import { validQuantity, allowsFractionalQuantity } from "@/lib/commerce";
import { productHref } from "@/lib/links";
import { Modal } from "./ui";
import { ProductPhoto, ProductImageNote } from "./product-photo";
import { verifiedPrice,priceLabel } from "@/lib/public-pricing";

export default function ProductQuickView({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { tr, money } = useTranslation();
  const [quantity, setQuantity] = useState(1);
  const [variant, setVariant] = useState(product.variants[0]);
  const valid = validQuantity(quantity, product.unit);
  return (
    <Modal open onClose={onClose} title={tr("Material quick view")}>
      <div className="quick-view-layout">
        <ProductPhoto
          product={product}
          className="quick-view-image"
          sizes="(max-width: 650px) 85vw, 35vw"
        />
        <div>
          <span className="brand-label">{tr(product.brand)}</span>
          <h3>{tr(product.name)}</h3>
          <p>{tr(product.description)}</p>
          <ProductImageNote product={product} />
          <div className="quick-view-price">
            <strong>{verifiedPrice(product)?tr(money(product.price)):tr(priceLabel(product))}</strong>
            <span>
              {verifiedPrice(product)?`/ ${tr(product.unit)}`:tr("Contact for availability")}
            </span>
          </div>
          <label className="field">
            {tr("Size / variant")}
            <select
              value={variant}
              onChange={(event) => setVariant(event.target.value)}
            >
              {product.variants.map((item) => (
                <option key={item} value={item}>
                  {tr(item)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {tr("Quantity (")}
            {tr(product.unit)})
            <input
              aria-label={tr("Quick view quantity")}
              type="number"
              value={quantity || ""}
              min="1"
              max="100000"
              step={allowsFractionalQuantity(product.unit) ? "0.01" : "1"}
              onChange={(event) => setQuantity(+event.target.value)}
            />
          </label>
          <p className="fine-print">
            {tr(
              "Confirm availability and the final price with Rabi.",
            )}
          </p>
          <div className="quick-view-actions">
            <button
              className="btn"
              disabled={!valid || product.availability === "unavailable"}
              onClick={() => {
                addToBasket(product, quantity, variant);
                onClose();
              }}
            >
              {tr("Add to my list")}
            </button>
            <Link href={productHref(product)} className="text-link">
              {tr("Full product details")}
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
