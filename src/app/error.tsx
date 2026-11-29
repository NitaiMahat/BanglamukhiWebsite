"use client";
import { useTranslation } from "@/lib/use-translation";
import { useDocumentMetadata } from "@/lib/use-document-metadata";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  useDocumentMetadata("Something interrupted this page.");
  const { tr } = useTranslation();
  return (
    <div className="container section">
      <div className="empty-state">
        <h1 style={{ fontSize: "2rem" }}>
          {tr("Something interrupted this page.")}
        </h1>
        <p style={{ marginTop: 20 }}>
          {tr(
            "Please try again. Your saved demo quotations remain in this browser.",
          )}
        </p>
        <button className="btn" onClick={reset}>
          {tr("Try again")}
        </button>
      </div>
    </div>
  );
}
