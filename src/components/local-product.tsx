"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { useStore } from "@/lib/store";
import { ProductDetail } from "./product-detail";
import { Empty } from "./ui";
import { useDocumentMetadata } from "@/lib/use-document-metadata";
export function LocalProduct({ slug }: { slug: string }) {
  const { tr } = useTranslation();
  const { products } = useStore();
  const p = products.find((p) => p.slug === slug);
  useDocumentMetadata(p?.name || "Local demo material", p?.description);
  return p ? (
    <ProductDetail product={p} />
  ) : (
    <div className="container section">
      <Empty title={tr("This demo material is not in this browser.")}>
        <p>
          {tr(
            "Products added in the dashboard are stored on the device where they were created.",
          )}
        </p>
        <Link href="/products" className="btn">
          {tr("Browse materials")}
        </Link>
      </Empty>
    </div>
  );
}
