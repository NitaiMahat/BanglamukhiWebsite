import { after } from "next/server";
import {
  apiError,
  backendConfigured,
  hash,
  inquiryToken,
  mutationOrigin,
  rateLimit,
  readLimited,
  serviceDB,
} from "@/lib/backend";
import { InputError, validUUID, validateInquiry } from "@/lib/business-domain";
import {
  MAX_FILES,
  MAX_REQUEST_BYTES,
  validateUpload,
} from "@/lib/upload-validation";
import { dispatchNotifications } from "@/lib/notifications";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(
    {
      configured: backendConfigured(),
      maxFiles: MAX_FILES,
      maxTotalBytes: MAX_REQUEST_BYTES,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(request: Request) {
  try {
    mutationOrigin(request);
    const db = serviceDB();
    await rateLimit(request, "inquiry", 20);
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.startsWith("multipart/form-data"))
      throw new InputError("Use the quotation request form.", 415);
    const bytes = await readLimited(request, MAX_REQUEST_BYTES);
    const form = await new Request(request.url, {
      method: "POST",
      headers: { "content-type": contentType },
      body: bytes as BodyInit,
    }).formData();
    if (form.get("website"))
      throw new InputError("Unable to submit this request.", 422);
    const key = form.get("idempotencyKey");
    if (!validUUID(key)) throw new InputError("Reload the form and try again.");
    let raw;
    try {
      raw = JSON.parse(String(form.get("data") || ""));
    } catch {
      throw new InputError("Check your request details.", 400);
    }
    const input = validateInquiry(raw);
    const files = form
      .getAll("attachments")
      .filter((v): v is File => v instanceof File && v.size > 0);
    if (files.length > MAX_FILES)
      throw new InputError("Attach up to three files.");
    if (
      input.kind === "attachment" &&
      !files.length &&
      !input.items.length &&
      !input.requirements
    )
      throw new InputError(
        "Please attach a material list or describe what you need.",
      );
    const validated = [];
    for (const file of files) {
      const data = new Uint8Array(await file.arrayBuffer());
      const ext = validateUpload(file.name, file.type, data);
      validated.push({
        data,
        name: file.name,
        type: file.type,
        size: file.size,
        digest: hash(data),
        ext,
      });
    }
    const requestHash = hash(
      JSON.stringify({
        input,
        files: validated.map((f) => ({
          name: f.name,
          type: f.type,
          size: f.size,
          digest: f.digest,
        })),
      }),
    );
    const token = inquiryToken(key);
    // Check idempotency before touching storage. A retry after an ambiguous network
    // failure returns the same reference and capability token, never another lead.
    const existing = await db
      .from("inquiries")
      .select("reference,request_hash")
      .eq("idempotency_key", key)
      .maybeSingle();
    if (existing.error) throw existing.error;
    if (existing.data) {
      if (existing.data.request_hash !== requestHash)
        throw new InputError(
          "This request was already submitted. Start a new request to change it.",
          409,
        );
      return Response.json(
        { reference: existing.data.reference, token, duplicate: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    const attachments: {
      path: string;
      name: string;
      type: string;
      size: number;
    }[] = [];
    for (const file of validated) {
      const path = `${key}/${file.digest}.${file.ext}`;
      if (attachments.some((a) => a.path === path)) continue;
      const upload = await db.storage
        .from("material-lists")
        .upload(path, file.data, { contentType: file.type, upsert: false });
      if (
        upload.error &&
        !/already exists|duplicate/i.test(upload.error.message)
      )
        throw upload.error;
      attachments.push({
        path,
        name: file.name,
        type: file.type,
        size: file.size,
      });
    }
    const result = await db.rpc("be_submit_inquiry", {
      p_key: key,
      p_hash: requestHash,
      p_token_hash: hash(token),
      p_data: input,
      p_attachments: attachments,
      p_actor: null,
    });
    if (result.error) throw result.error;
    after(async () => {
      try {
        await dispatchNotifications();
      } catch {
        console.error("notification_dispatch_failed");
      }
    });
    return Response.json(
      {
        reference: result.data.reference,
        token,
        duplicate: result.data.duplicate,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
