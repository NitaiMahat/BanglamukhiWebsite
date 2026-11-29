"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { attributionFrom } from "@/lib/business-domain";
import {
  enableConversionTracking,
  trackBusinessEvent,
} from "@/lib/conversion-tracking";
export function AcquisitionTracker({ enabled = false }: { enabled?: boolean }) {
  const path = usePathname();
  useEffect(() => {
    if (
      path.startsWith("/admin") ||
      path.startsWith("/q/") ||
      path.startsWith("/demo")
    )
      return;
    enableConversionTracking(enabled);
    try {
      const url = new URL(location.href);
      if (
        !sessionStorage.getItem("be-acquisition") ||
        url.searchParams.has("utm_source")
      )
        sessionStorage.setItem(
          "be-acquisition",
          JSON.stringify(attributionFrom(location.href, document.referrer)),
        );
    } catch {
      /* Attribution is optional; requests still work. */
    }
    if (/^\/(?:ne\/)?products\/[^/]+$/.test(path))
      trackBusinessEvent("product_viewed");
    if (path === "/quotation" || path === "/ne/quotation")
      trackBusinessEvent("quotation_started");
    const click = (e: MouseEvent) => {
      const el = (e.target as Element)?.closest?.("a");
      if (!el) return;
      const href = el.getAttribute("href") || "";
      if (href.startsWith("tel:")) trackBusinessEvent("call_clicked");
      else if (href.includes("wa.me/")) trackBusinessEvent("message_clicked");
      else if (href.includes("google.com/maps/dir"))
        trackBusinessEvent("directions_clicked");
    };
    document.addEventListener("click", click);
    return () => {
      document.removeEventListener("click", click);
      enableConversionTracking(false);
    };
  }, [path, enabled]);
  return null;
}
