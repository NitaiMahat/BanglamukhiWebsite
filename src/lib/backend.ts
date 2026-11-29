import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { createHash, createHmac } from "node:crypto";
import { InputError } from "./business-domain";
import { isSameOrigin } from "./server-request";

export const SESSION_COOKIE = "be-staff-access";
export function backendConfigured() {
  return !!(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_PUBLISHABLE_KEY &&
    process.env.SUPABASE_SECRET_KEY &&
    (process.env.INQUIRY_TOKEN_SECRET?.length || 0) >= 32
  );
}
function config() {
  if (!backendConfigured())
    throw new InputError(
      "Online requests are not connected yet. Please call the shop on +977 9841233821.",
      503,
    );
  return {
    url: process.env.SUPABASE_URL!,
    key: process.env.SUPABASE_PUBLISHABLE_KEY!,
    secret: process.env.SUPABASE_SECRET_KEY!,
  };
}
export function serviceDB() {
  const c = config();
  return createClient(c.url, c.secret, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "no-store",
          signal: init?.signal || AbortSignal.timeout(15000),
        }),
    },
  });
}
export function authClient() {
  const c = config();
  return createClient(c.url, c.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
export function hash(value: string | Uint8Array) {
  return createHash("sha256").update(value).digest("hex");
}
export function inquiryToken(key: string) {
  config();
  return createHmac("sha256", process.env.INQUIRY_TOKEN_SECRET!)
    .update(key)
    .digest("hex");
}
export async function requireStaff(owner = false) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token)
    throw new InputError("Please sign in to the staff dashboard.", 401);
  const { data, error } = await authClient().auth.getUser(token);
  if (error || !data.user)
    throw new InputError("Your session expired. Please sign in again.", 401);
  const db = serviceDB();
  const membership = await db
    .from("staff_accounts")
    .select("user_id,name,role,active")
    .eq("user_id", data.user.id)
    .eq("active", true)
    .maybeSingle();
  if (membership.error) throw membership.error;
  if (!membership.data || (owner && membership.data.role !== "owner"))
    throw new InputError(
      "This account does not have permission for this action.",
      403,
    );
  return { db, staff: membership.data, token };
}
export function mutationOrigin(request: Request) {
  if (!isSameOrigin(request))
    throw new InputError(
      "Invalid request origin. Reload the page and try again.",
      403,
    );
}
export async function readJson(request: Request, max = 100000) {
  const raw = await readLimited(request, max);
  try {
    const parsed = JSON.parse(new TextDecoder().decode(raw));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      throw new InputError("Invalid request data.", 400);
    return parsed;
  } catch {
    throw new InputError("Invalid request data.", 400);
  }
}
export async function readLimited(
  request: Request,
  max: number,
): Promise<Uint8Array> {
  if (Number(request.headers.get("content-length")) > max)
    throw new InputError("Request is too large.", 413);
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) {
        await reader.cancel();
        throw new InputError("Request is too large.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}
export function apiError(error: unknown) {
  if (error instanceof InputError)
    return Response.json(
      { error: error.message },
      { status: error.status, headers: { "Cache-Control": "no-store" } },
    );
  const message =
    error && typeof error === "object" && "message" in error
      ? String(error.message)
      : "";
  const known: Record<string, string> = {
    idempotency_conflict:
      "This request was already submitted with different details. Start a new request.",
    version_conflict:
      "Another staff member changed this quotation. Reload before editing.",
    valid_issued_quote_required:
      "Issue a valid quotation before confirming the order.",
    issue_quotation_first: "Issue the quotation before marking it sent.",
    terminal_inquiry:
      "This inquiry is closed. Create a new inquiry for a new requirement.",
    confirm_order_first: "Confirm the order before marking it completed.",
    confirmed_order_requires_owner_review:
      "A recorded order can only move to completed. Corrections need owner review.",
    inquiry_closed_or_missing: "This inquiry is closed or unavailable.",
  };
  for (const [key, label] of Object.entries(known))
    if (message.includes(key))
      return Response.json({ error: label }, { status: 409 });
  // Log codes only: database messages can contain customer data or secrets.
  console.error("business_api_failure", {
    code:
      error && typeof error === "object" && "code" in error
        ? String(error.code)
        : "unexpected",
  });
  return Response.json(
    {
      error:
        "The server could not complete this action. Your information has not been confirmed saved. Retry or call the shop.",
    },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}
export async function rateLimit(
  request: Request,
  scope: string,
  limit: number,
  minutes = 15,
) {
  // Only trust a platform header explicitly configured by the deployment owner.
  const header = process.env.TRUSTED_IP_HEADER;
  const address = header
    ? request.headers.get(header)?.split(",")[0]?.trim() || "unknown"
    : "shared";
  const { data, error } = await serviceDB().rpc("be_rate_limit", {
    p_key: hash(`${scope}:${address}`),
    p_limit: limit,
    p_minutes: minutes,
  });
  if (error) throw error;
  if (!data)
    throw new InputError(
      "Too many requests. Please try again later or call the shop.",
      429,
    );
}
