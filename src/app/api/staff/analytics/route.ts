import {
  apiError,
  mutationOrigin,
  readJson,
  requireStaff,
} from "@/lib/backend";
import { amount, InputError, textField } from "@/lib/business-domain";
export async function GET() {
  try {
    const { db, staff } = await requireStaff();
    const [campaigns, events, costs] = await Promise.all([
      db
        .from("campaigns")
        .select("id,name,source,expenditure")
        .order("created_at", { ascending: false })
        .limit(200),
      db
        .from("conversion_events")
        .select("event,source,campaign")
        .order("created_at", { ascending: false })
        .limit(10000),
      staff.role === "owner"
        ? db
            .from("quotation_costs")
            .select(
              "estimated_contribution,quotation:quotations(state,inquiry:inquiries(campaign,source))",
            )
            .limit(10000)
        : Promise.resolve({ data: null, error: null }),
    ]);
    if (campaigns.error || events.error || costs.error)
      throw campaigns.error || events.error || costs.error;
    return Response.json(
      {
        campaigns: campaigns.data,
        events: events.data,
        costs: costs.data,
        scope: "Latest 10,000 events and cost records; up to 200 campaigns",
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
    const { db } = await requireStaff(true);
    const b = await readJson(request, 2000);
    const source = textField(b.source, 80, "source", 1);
    if (!/^[a-z_]+$/.test(source))
      throw new InputError("Use a campaign source without spaces.");
    const { error } = await db.from("campaigns").upsert(
      {
        name: textField(b.name, 100, "campaign name", 1),
        source,
        expenditure: amount(Number(b.expenditure), "campaign expenditure"),
      },
      { onConflict: "name" },
    );
    if (error) throw error;
    return Response.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
