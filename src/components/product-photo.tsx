"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import type { Product } from "@/lib/types";
import { productVisual } from "@/lib/product-images";
import { Photo } from "./photo";

export function ProductPhoto({
  product,
  className,
  sizes,
  priority,
  label = false,
}: {
  product: Product;
  className?: string;
  sizes?: string;
  priority?: boolean;
  label?: boolean;
}) {
  const { tr } = useTranslation();
  const image = productVisual(product);
  return (
    <>
      <Photo
        src={image.src}
        alt={tr(image.alt)}
        contain={image.contain}
        className={className}
        sizes={sizes}
        priority={priority}
      />
      {label && image.sample && (
        <span className="sample-image-label">{tr(image.label)}</span>
      )}
    </>
  );
}

export function ProductImageNote({ product }: { product: Product }) {
  const { tr } = useTranslation();
  const image = productVisual(product);
  return (
    <p className="fine-print sample-image-description">
      {tr(image.label || "Product image")}
      {tr(". Confirm the exact brand, size and finish with Rabi.")}
      {image.sample && (
        <>
          {tr(" ")}
          <Link href={`/image-credits#${image.sample.key}`}>
            {tr("Image details")}
          </Link>
        </>
      )}
    </p>
  );
}
