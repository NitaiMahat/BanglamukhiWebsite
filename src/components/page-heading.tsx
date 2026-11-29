"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { useDocumentMetadata } from "@/lib/use-document-metadata";
export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  const { tr } = useTranslation();
  useDocumentMetadata(title, description);
  return (
    <div className="page-heading">
      <div className="container">
        <div className="breadcrumb">
          <Link href="/">{tr("Home")}</Link>
          <span>/</span>
          <span>{tr(title)}</span>
        </div>
        <span className="eyebrow">{tr(eyebrow)}</span>
        <h1>{tr(title)}</h1>
        <p>{tr(description)}</p>
      </div>
    </div>
  );
}
