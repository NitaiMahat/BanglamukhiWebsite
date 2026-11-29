"use client";
import { useState } from "react";
import { QuoteSheet } from "./quote-sheet";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/use-translation";
import { useBusiness } from "./business-provider";
import type { QuoteRecord } from "@/lib/business-records";
import { addCustomMaterials } from "@/lib/material-draft";
export function QuoteDocument({
  quote: q,
  customer,
  canReorder = false,
}: {
  quote: QuoteRecord;
  customer: string;
  canReorder?: boolean;
}) {
  const business = useBusiness();
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const router = useRouter();
  const [copying, setCopying] = useState(false);
  const expired =
    q.valid_until <
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kathmandu",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  return (
    <div className="container section quote-document-wrap">
      <div className="quote-document-actions">
        <button className="btn" onClick={() => window.print()}>
          {t("Print / Save as PDF", "प्रिन्ट / PDF सुरक्षित गर्नुहोस्")}
        </button>
        {canReorder && (
          <button
            className="btn btn-outline"
            disabled={copying}
            onClick={() => {
              setCopying(true);
              addCustomMaterials(
                q.items.map((i) => ({
                  name: i.name,
                  quantity: i.quantity,
                  unit: i.unit,
                  specification: i.specification,
                })),
              );
              router.push("/quotation");
            }}
          >
            {t(
              "Copy list & request updated prices",
              "सूची प्रतिलिपि गरेर नयाँ मूल्य माग्नुहोस्",
            )}
          </button>
        )}
      </div>
      <QuoteSheet
        quote={q}
        customer={customer}
        business={business}
        language={language}
        expired={expired}
      />
    </div>
  );
}
