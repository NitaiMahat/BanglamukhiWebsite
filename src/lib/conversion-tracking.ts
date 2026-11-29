"use client";
let enabled = false;
export function enableConversionTracking(value: boolean) {
  enabled = value;
}
export function trackBusinessEvent(event: string) {
  if (!enabled) return;
  try {
    const attribution = JSON.parse(
      sessionStorage.getItem("be-acquisition") || "{}",
    );
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, attribution }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* Tracking never blocks a customer action. */
  }
}
