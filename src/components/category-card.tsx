"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import type { Category } from "@/lib/types";
import { Photo } from "./ui";
export function CategoryCard({
  category: c,
  count,
}: {
  category: Category;
  count: number;
}) {
  const { tr } = useTranslation();
  return (
    <Link href={`/categories/${c.slug}`} className="category-card">
      <Photo
        src={c.image}
        alt={tr(c.name)}
        contain={c.image.endsWith(".png")}
        sizes="(max-width: 650px) 45vw, (max-width: 1000px) 30vw, 200px"
      />
      <div>
        <h3>{tr(c.short)}</h3>
        <span>
          {tr(count)} {tr(count === 1 ? "material" : "materials")}
        </span>
      </div>
      <span className="category-corner" aria-hidden="true">
        +
      </span>
    </Link>
  );
}
