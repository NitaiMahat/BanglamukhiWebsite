import { randomBytes } from "node:crypto";
import {
  apiError,
  hash,
  mutationOrigin,
  readJson,
  requireStaff,
} from "@/lib/backend";
import {
  amount,
  InputError,
  inquiryStatuses,
  textField,
  validUUID,
  validateQuote,
} from "@/lib/business-domain";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    mutationOrigin(request);
    const { id } = await params;
    if (!validUUID(id)) throw new InputError("Invalid inquiry.");
    const body = await readJson(request);
    const { db, staff } = await requireStaff(body.action === "costs");
    if (body.action === "update") {
      if (!inquiryStatuses.includes(body.status))
        throw new InputError("Choose an inquiry status.");
      const due = body.due ? new Date(body.due) : null;
      if (due && Number.isNaN(due.getTime()))
        throw new InputError("Check the follow-up date.");
      const { error } = await db.rpc("be_update_inquiry", {
        p_id: id,
        p_status: body.status,
        p_note: textField(body.note || "", 2000, "internal note"),
        p_due: due?.toISOString() || null,
        p_lost_reason: textField(
          body.lostReason || "",
          500,
          "lost reason",
          body.status === "lost" ? 1 : 0,
        ),
        p_actor: staff.user_id,
      });
      if (error) throw error;
    } else if (body.action === "quote") {
      const input = validateQuote(body.quote);
      const { data, error } = await db.rpc("be_save_quote", {
        p_inquiry: id,
        p_data: input,
        p_actor: staff.user_id,
      });
      if (error) throw error;
      return Response.json({ id: data });
    } else if (body.action === "share") {
      const token = randomBytes(32).toString("hex");
      const { data, error } = await db
        .from("quotations")
        .update({
          share_hash: hash(token),
          shared_at: new Date().toISOString(),
        })
        .eq("inquiry_id", id)
        .eq("state", "issued")
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data)
        throw new InputError(
          "Issue a quotation before creating a sharing link.",
        );
      return Response.json(
        { path: `/q/${token}` },
        { headers: { "Cache-Control": "no-store" } },
      );
    } else if (body.action === "followup_done") {
      if (!validUUID(body.taskId)) throw new InputError("Invalid follow-up.");
      const { error } = await db
        .from("follow_up_tasks")
        .update({ done: true })
        .eq("id", body.taskId)
        .eq("inquiry_id", id);
      if (error) throw error;
    } else if (body.action === "costs") {
      const q = await db
        .from("quotations")
        .select("id,total,tax")
        .eq("inquiry_id", id)
        .single();
      if (q.error) throw q.error;
      const purchase = amount(body.purchase, "purchase cost"),
        transport = amount(body.transport, "transport cost"),
        handling = amount(body.handling, "handling cost"),
        other = amount(body.other, "other costs"),
        threshold = amount(body.threshold || 0, "warning threshold");
      if (!["unpaid", "partial", "paid"].includes(body.paymentStatus))
        throw new InputError("Choose a collection status.");
      const { error } = await db.from("quotation_costs").upsert({
        quotation_id: q.data.id,
        purchase,
        transport,
        handling,
        other,
        threshold,
        estimated_contribution:
          Number(q.data.total) -
          Number(q.data.tax) -
          purchase -
          transport -
          handling -
          other,
        payment_status: body.paymentStatus,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    } else throw new InputError("Unknown staff action.");
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { db } = await requireStaff(true);
    const { id } = await params;
    if (!validUUID(id)) throw new InputError("Invalid inquiry.");
    const q = await db
      .from("quotations")
      .select("id")
      .eq("inquiry_id", id)
      .maybeSingle();
    if (q.error) throw q.error;
    if (!q.data) return Response.json({ costs: null });
    const { data, error } = await db
      .from("quotation_costs")
      .select(
        "purchase,transport,handling,other,threshold,estimated_contribution,payment_status",
      )
      .eq("quotation_id", q.data.id)
      .maybeSingle();
    if (error) throw error;
    return Response.json(
      { costs: data },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
