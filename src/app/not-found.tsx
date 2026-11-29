"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { useDocumentMetadata } from "@/lib/use-document-metadata";
export default function NotFound() {
  useDocumentMetadata("PAGE NOT FOUND");
  const { tr } = useTranslation();
  return (
    <div className="container section">
      <div className="empty-state">
        <span className="eyebrow">{tr("PAGE NOT FOUND")}</span>
        <h1 style={{ fontSize: "2.2rem" }}>
          {tr("Let’s get your build back on track.")}
        </h1>
        <p style={{ marginTop: 20 }}>
          {tr("This page or material could not be found.")}
        </p>
        <Link className="btn" href="/products">
          {tr("Browse construction materials")}
        </Link>
      </div>
    </div>
  );
}
