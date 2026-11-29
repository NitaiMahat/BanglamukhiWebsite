import {
  apiError,
  mutationOrigin,
  readJson,
  requireStaff,
} from "@/lib/backend";
import { defaultBusinessSettings } from "@/lib/business-settings";
import { InputError, phoneNumber, textField } from "@/lib/business-domain";
export async function GET() {
  try {
    const { db } = await requireStaff(true);
    const { data, error } = await db
      .from("business_settings")
      .select("public_settings,low_contribution_threshold")
      .eq("id", true)
      .single();
    if (error) throw error;
    return Response.json(
      {
        settings: { ...defaultBusinessSettings, ...data.public_settings },
        threshold: data.low_contribution_threshold,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    return apiError(e);
  }
}
export async function POST(request: Request) {
  try {
    mutationOrigin(request);
    const { db, staff } = await requireStaff(true);
    const b = await readJson(request, 20000);
    const settings = { ...defaultBusinessSettings };
    for (const k of Object.keys(
      defaultBusinessSettings,
    ) as (keyof typeof defaultBusinessSettings)[]) {
      if (k === "quotationValidityDays") {
        const v = Number(b[k]);
        if (!Number.isInteger(v) || v < 1 || v > 90)
          throw new InputError("Quotation validity must be 1 to 90 days.");
        settings[k] = v;
      } else
        settings[k] = textField(b[k] ?? "", k === "address" ? 500 : 1000, k);
    }
    settings.phone = phoneNumber(settings.phone);
    if (settings.whatsapp) settings.whatsapp = phoneNumber(settings.whatsapp);
    if (settings.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email))
      throw new InputError("Check business email.");
    for (const value of [settings.facebook, settings.instagram]) {
      if (!value) continue;
      try {
        if (new URL(value).protocol !== "https:") throw new Error();
      } catch {
        throw new InputError("Social links must be valid HTTPS addresses.");
      }
    }
    const { error } = await db
      .from("business_settings")
      .update({
        public_settings: settings,
        updated_at: new Date().toISOString(),
      })
      .eq("id", true);
    if (error) throw error;
    await db
      .from("activity_logs")
      .insert({ actor: staff.user_id, action: "business_settings_updated" });
    return Response.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
