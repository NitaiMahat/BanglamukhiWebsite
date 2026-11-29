import {
  apiError,
  mutationOrigin,
  readJson,
  requireStaff,
} from "@/lib/backend";
import {
  customerTypes,
  InputError,
  phoneNumber,
  textField,
  validUUID,
} from "@/lib/business-domain";
export async function GET() {
  try {
    const { db } = await requireStaff();
    const { data, error } = await db
      .from("customers")
      .select(
        "id,name,phone,customer_type,location,notes,marketing_consent,active,last_interaction,preferred_contact",
      )
      .order("last_interaction", { ascending: false })
      .limit(1000);
    if (error) throw error;
    return Response.json(
      { customers: data },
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
    const body = await readJson(request);
    const rows: Record<string, unknown>[] = Array.isArray(body.customers)
      ? body.customers
      : [body];
    if (rows.length > 200 || !rows.length)
      throw new InputError("Import 1 to 200 customers at a time.");
    const customers = rows.map((row) => ({
      name: textField(row.name, 120, "customer name", 2),
      phone: phoneNumber(row.phone || "", false) || null,
      customer_type: customerTypes.includes(
        row.customer_type as (typeof customerTypes)[number],
      )
        ? String(row.customer_type)
        : "other",
      location: textField(row.location || "", 250, "location"),
      notes: textField(row.notes || "", 2000, "customer notes"),
      marketing_consent: false,
      active: true,
    }));
    // Import never overwrites profiles or grants consent. A duplicate is surfaced
    // for review and the insert statement is atomic.
    const phones = customers
      .map((c) => c.phone)
      .filter((p): p is string => !!p);
    if (new Set(phones).size !== phones.length)
      throw new InputError("Duplicate phone numbers in this import.");
    const existing = phones.length
      ? await db.from("customers").select("phone").in("phone", phones)
      : { data: [], error: null };
    if (existing.error) throw existing.error;
    if (existing.data?.length)
      throw new InputError(
        "Some phone numbers already exist. Remove those rows and review their existing profiles.",
        409,
      );
    if (body.preview)
      return Response.json({ customers, count: customers.length });
    const { error } = await db.from("customers").insert(customers);
    if (error) throw error;
    await db
      .from("activity_logs")
      .insert({ actor: staff.user_id, action: "customers_added" });
    return Response.json({ created: customers.length }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
export async function PATCH(request: Request) {
  try {
    mutationOrigin(request);
    const { db } = await requireStaff();
    const b = await readJson(request);
    if (!validUUID(b.id)) throw new InputError("Invalid customer.");
    const { error } = await db
      .from("customers")
      .update({
        name: textField(b.name, 120, "name", 2),
        notes: textField(b.notes || "", 2000, "notes"),
        active: b.active === true,
        preferred_contact:
          b.preferred_contact === "whatsapp" ? "whatsapp" : "phone",
      })
      .eq("id", b.id);
    if (error) throw error;
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
