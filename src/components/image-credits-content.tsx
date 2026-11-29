"use client";
import pageMessages from "@/lib/translations/image-credits.json";
import { registerTranslations } from "@/lib/i18n";
registerTranslations(pageMessages);
import { useTranslation } from "@/lib/use-translation";

import Image from "next/image";
import credits from "@/data/product-image-credits.json";
import { PageHeading } from "@/components/page-heading";
export function ImageCreditsContent() {
  const { tr } = useTranslation();
  return (
    <>
      <PageHeading
        eyebrow={tr("ABOUT OUR SAMPLE IMAGES")}
        title={tr("Recognise the material.")}
        description={tr(
          "Product images help you identify the type of item. They do not confirm the exact brand, size, finish, accessories or stock available at our shop.",
        )}
      />
      <div className="container section image-credits-page">
        <div className="image-credits-intro">
          <h2>{tr("Real product reference images.")}</h2>
          <p>
            {tr(
              "All 88 products use real sourced images, covering 68 product and material types. Sources include manufacturer product pages, retailer product listings and credited Wikimedia photographs. Related sizes may share a product-family image.",
            )}
          </p>
          <p>
            {tr(
              "These are reference images, not photographs of the shop's current inventory or staff. Confirm the exact brand, size, finish and included accessories with Rabi. Rights remain with the credited publishers and creators; an open license applies only where explicitly stated below.",
            )}
          </p>
        </div>
        <div className="image-credit-grid">
          {credits.map((credit) => (
            <article
              id={credit.key}
              key={credit.key}
              className="image-credit-entry"
            >
              <div className="image-credit-preview">
                <Image
                  src={credit.src}
                  alt={tr(credit.alt)}
                  fill
                  sizes="(max-width: 650px) 90vw, (max-width: 1000px) 45vw, 30vw"
                />
              </div>
              <h3>{tr(credit.alt)}</h3>
              <p>{tr(credit.author)}</p>
              <p>
                <a href={credit.source} target="_blank" rel="noreferrer">
                  {tr("Original image & credit")}
                </a>
                {tr(" ")}·{tr(" ")}
                <a
                  href={credit.licenseUrl || credit.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {tr(credit.license)}
                </a>
              </p>
              <p className="fine-print">{tr(credit.changes)}</p>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
