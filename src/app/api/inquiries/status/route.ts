import {
  apiError,
  hash,
  mutationOrigin,
  rateLimit,
  readJson,
  serviceDB,
} from "@/lib/backend";
import { InputError } from "@/lib/business-domain";
export async function POST(request: Request) {
  try {
    mutationOrigin(request);
    await rateLimit(request, "status", 40);
    const body = await readJson(request, 1000);
    if (
      typeof body.token !== "string" ||
      !/^[a-f0-9]{64}$/.test(body.token) ||
      typeof body.reference !== "string" ||
      body.reference.length > 40
    )
      throw new InputError("Check your reference and private access code.");
    const result = await serviceDB()
      .from("inquiries")
      .select("reference,status,created_at,updated_at")
      .eq("reference", body.reference)
      .eq("token_hash", hash(body.token))
      .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data)
      throw new InputError(
        "Request not found. Check the reference and private access code.",
        404,
      );
    return Response.json(result.data, {
      headers: {
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
