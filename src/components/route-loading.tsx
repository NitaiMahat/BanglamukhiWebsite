"use client";
import { useTranslation } from "@/lib/use-translation";

export default function RouteLoading() {
  const { tr } = useTranslation();
  return (
    <div className="loading-state" role="status">
      <span className="spinner" />
      {tr("Getting your materials ready…")}
    </div>
  );
}
