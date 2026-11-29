"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { useState, type KeyboardEvent } from "react";
import { MapPin, MessageCircle, ScanLine, Layers3 } from "lucide-react";
import { brandContent } from "@/lib/config";
import { useCatalogProducts } from "./business-provider";
import { verifiedPrice,priceLabel } from "@/lib/public-pricing";
import { productHref } from "@/lib/links";
import { Photo } from "./photo";
import { ProductPhoto } from "./product-photo";
import { ConstructionScene } from "./construction-scene";

const materials = [
  {
    id: "p1",
    category: "steel",
    en: "Steel",
    ne: "रड",
    image: "/images/steel-photo.jpg",
    detail: "Steel reinforcement rods",
  },
  {
    id: "p9",
    category: "cement",
    en: "Cement",
    ne: "सिमेन्ट",
    image: "/images/cement.jpg",
    detail: "Stacked cement bags",
  },
  {
    id: "p15",
    category: "pipes",
    en: "Pipes",
    ne: "पाइप",
    image: "/images/pipes-photo.jpg",
    detail: "Plumbing pipes",
  },
  {
    id: "p27",
    category: "tanks",
    en: "Tanks",
    ne: "ट्याङ्की",
    image: "/images/tank-banner-2.jpg",
    detail: "Water storage tanks",
  },
];

export function MaterialHero() {
  const { tr, money, language } = useTranslation();
  const products = useCatalogProducts();
  const [active, setActive] = useState(0);
  const material = materials[active];
  const product =
    products.find((p) => p.id === material.id) ??
    products.find((p) => p.category === material.category);
  const ne = language === "ne";
  function navigateTabs(event: KeyboardEvent<HTMLDivElement>) {
    const next =
      event.key === "ArrowRight"
        ? (active + 1) % materials.length
        : event.key === "ArrowLeft"
          ? (active + materials.length - 1) % materials.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? materials.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    event.currentTarget
      .querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [next]?.focus();
  }
  return (
    <section className="hero material-hero" aria-labelledby="hero-title">
      <div className="container hero-workspace">
        <div className="hero-content">
          <span className="eyebrow hero-eyebrow">
            <span />
            {tr(brandContent[language].slogan)}
          </span>
          <h1 id="hero-title">{ne ? <>तपाईंको निर्माण,<br/><em>हाम्रो साथ।</em></> : <>Your Construction.<br/><em>Our Commitment.</em></>}</h1>
          <p>
            {tr(
              ne
                ? "थाइबा, ललितपुरमा रड, सिमेन्ट, पाइप र हार्डवेयर। सामग्री छान्नुहोस्, सूची बनाउनुहोस् र रविसँग मूल्य सोध्नुहोस्।"
                : "Steel, cement, pipes and hardware. Find your materials, make a list, and get a price from your local supplier in Thaiba.",
            )}
          </p>
          <div className="hero-actions"><Link href="/quotation" className="btn btn-gold"><MessageCircle size={18}/>{ne?"मूल्य प्रस्ताव माग्नुहोस्":"Request a quotation"}</Link><Link href="/products" className="btn btn-outline"><Layers3 size={18}/>{ne?"सामग्री हेर्नुहोस्":"Browse materials"}</Link></div>
          <div className="hero-location">
            <MapPin size={15} />
            <span>{tr("THAIBA · GODAWARI · LALITPUR")}</span>
          </div>
        </div>
        <div className="material-console">
          <ConstructionScene ne={ne} />
          <div className="console-label">
            <span>
              {tr(ne ? "चाहिएको सामग्री हेर्नुहोस्" : "FIND YOUR MATERIAL")}
            </span>
            <ScanLine size={19} aria-hidden="true" />
          </div>
          <div
            className="material-tabs"
            role="tablist"
            aria-label={tr(ne ? "सामग्रीको प्रकार" : "Explore material types")}
            onKeyDown={navigateTabs}
          >
            {materials.map((item, index) => (
              <button
                key={item.id}
                id={`material-tab-${index}`}
                role="tab"
                aria-selected={active === index}
                aria-controls="material-panel"
                tabIndex={active === index ? 0 : -1}
                onClick={() => setActive(index)}
              >
                {tr(ne ? item.ne : item.en)}
              </button>
            ))}
          </div>
          <div
            id="material-panel"
            role="tabpanel"
            aria-labelledby={`material-tab-${active}`}
            tabIndex={0}
          >
            <div className="material-image" key={material.id}>
              {product ? (
                <ProductPhoto product={product} sizes="66px" />
              ) : (
                <Photo
                  src={material.image}
                  alt={tr(material.detail)}
                  sizes="66px"
                />
              )}
            </div>
            <div className="material-console-info">
              <div>
                <span className="console-brand">
                  {tr(product?.brand ?? (ne ? material.ne : material.en))}
                </span>
                <h2>
                  {tr(
                    product?.name ??
                      (ne
                        ? "उपलब्ध सामग्री हेर्नुहोस्"
                        : "Explore available materials"),
                  )}
                </h2>
                <p>{tr(product?.variants[0])}</p>
              </div>
              <div className="console-price"><span>{ne?"तपाईंको सामग्री सूची":"YOUR MATERIAL LIST"}</span><strong>{product && verifiedPrice(product)?money(product.price):tr(product?priceLabel(product):"Request current price")}</strong><span>{ne?"उपलब्धता पुष्टि गर्नुहोस्":"Confirm availability"}</span></div>
            </div>
            <Link
              className="console-action"
              href={
                product
                  ? productHref(product)
                  : `/categories/${material.category}`
              }
            >
              <span>
                {tr(ne ? "सामग्रीको विवरण हेर्नुहोस्" : "View material details")}
              </span>
              <ScanLine size={19} aria-hidden="true" />
            </Link>
          </div>
          <div className="console-footnote">
            <span>
              {tr(
                ne
                  ? "साइज पक्का छैन? रविसँग सहयोग माग्नुहोस्।"
                  : "Unsure about sizes? Ask Rabi for help.",
              )}
            </span>
            <Link href="/contact">{tr(ne ? "सहयोग" : "Get help")}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
