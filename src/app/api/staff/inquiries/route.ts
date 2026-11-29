import {
  apiError,
  hash,
  inquiryToken,
  mutationOrigin,
  readJson,
  requireStaff,
} from "@/lib/backend";
import { validateInquiry } from "@/lib/business-domain";
import { randomUUID } from "node:crypto";
export async function GET() {
  try {
    const { db } = await requireStaff();
    const { data, error } = await db
      .from("inquiries")
      .select(
        "id,reference,status,requirements,project_location,notes,delivery,source,campaign,created_at,updated_at,first_response_at,lost_reason,customer:customers(id,name,phone,customer_type,location,notes,marketing_consent,active,last_interaction,preferred_contact),items:inquiry_items(name,quantity,unit,specification,product_id),attachments:inquiry_attachments(id,name,bytes),history:inquiry_history(status,note,created_at),followups:follow_up_tasks(id,due_at,note,done),quotation:quotations(id,reference,version,state,subtotal,discount,transport,tax,tax_label,total,valid_until,terms,notes,items:quotation_items(name,specification,quantity,unit,price,line_total,position),revisions:quotation_revisions(version,created_at))",
      )
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return Response.json(
      {
        inquiries: data,
        scope: "Latest 500 inquiries",
        notificationConfigured: !!(
          process.env.INQUIRY_NOTIFICATION_WEBHOOK &&
          process.env.NOTIFICATION_WEBHOOK_SECRET
        ),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: Request) {
  try {
    mutationOrigin(request);
    const { db, staff } = await requireStaff();
    const raw = await readJson(request);
    const input = validateInquiry(raw, true);
    const key =
      typeof raw.idempotencyKey === "string" &&
      /^[0-9a-f-]{36}$/i.test(raw.idempotencyKey)
        ? raw.idempotencyKey
        : randomUUID();
    const { data, error } = await db.rpc("be_submit_inquiry", {
      p_key: key,
      p_hash: hash(JSON.stringify(input)),
      p_token_hash: hash(inquiryToken(key)),
      p_data: input,
      p_attachments: [],
      p_actor: staff.user_id,
    });
    if (error) throw error;
    return Response.json({ reference: data.reference }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
