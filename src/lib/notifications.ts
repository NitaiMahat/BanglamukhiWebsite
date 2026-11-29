import "server-only";
import { createHmac } from "node:crypto";
import { serviceDB } from "./backend";

/** Reference-only webhook; never sends customer names, phones or attachments. */
export async function dispatchNotifications() {
  const url = process.env.INQUIRY_NOTIFICATION_WEBHOOK;
  const secret = process.env.NOTIFICATION_WEBHOOK_SECRET;
  if (!url || !secret) return { configured: false, sent: 0 };
  if (new URL(url).protocol !== "https:")
    throw new Error("Notification HTTPS required");
  const db = serviceDB();
  let sent = 0;
  const now = new Date().toISOString();
  const pending = await db
    .from("notification_outbox")
    .select("id,inquiry_id,state,attempts")
    .in("state", ["pending", "failed", "sending"])
    .lte("next_attempt_at", now)
    .limit(10);
  if (pending.error) throw pending.error;
  for (const job of pending.data || []) {
    const lease = await db
      .from("notification_outbox")
      .update({
        state: "sending",
        attempts: job.attempts + 1,
        next_attempt_at: new Date(Date.now() + 300000).toISOString(),
      })
      .eq("id", job.id)
      .eq("state", job.state)
      .eq("attempts", job.attempts)
      .select("id")
      .maybeSingle();
    if (lease.error || !lease.data) continue;
    const body = JSON.stringify({
      event: "inquiry_received",
      notificationId: job.id,
      inquiryId: job.inquiry_id,
      dashboard: "/admin",
    });
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-BE-Signature": createHmac("sha256", secret)
            .update(body)
            .digest("hex"),
          "Idempotency-Key": job.id,
        },
        body,
        signal: AbortSignal.timeout(8000),
        redirect: "error",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await db
        .from("notification_outbox")
        .update({ state: "sent", last_error: null })
        .eq("id", job.id);
      sent++;
    } catch {
      await db
        .from("notification_outbox")
        .update({
          state: "failed",
          last_error: "Delivery failed; retry scheduled",
          next_attempt_at: new Date(
            Date.now() +
              Math.min(86400000, 60000 * 2 ** Math.min(job.attempts, 10)),
          ).toISOString(),
        })
        .eq("id", job.id);
    }
  }
  return { configured: true, sent };
}
