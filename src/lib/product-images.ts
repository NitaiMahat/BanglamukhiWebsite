import imageData from "@/data/product-images.json";
import type { Product } from "./types";

export type SampleImage = {
  key: string;
  src: string;
  alt: string;
  kind: "photo";
  legacySrc?: string;
};
const samples = imageData as Record<string, SampleImage>;

export function sampleImageFor(id: string): SampleImage | undefined {
  return samples[id];
}

export function productVisual(product: Product) {
  const sample = sampleImageFor(product.id);
  const matches = sample?.src === product.image;
  return {
    src: product.image,
    alt: matches ? `Sample ${sample.kind}: ${sample.alt}` : product.name,
    contain: matches || /\.(png|svg)$/i.test(product.image),
    sample: matches ? sample : undefined,
    label: matches ? "Sample photo" : "",
  };
}
