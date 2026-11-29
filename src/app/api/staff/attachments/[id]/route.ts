import { apiError, requireStaff } from "@/lib/backend";
import { InputError, validUUID } from "@/lib/business-domain";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { db } = await requireStaff();
    const { id } = await params;
    if (!validUUID(id)) throw new InputError("Invalid attachment.");
    const { data, error } = await db
      .from("inquiry_attachments")
      .select("storage_path,name")
      .eq("id", id)
      .single();
    if (error) throw error;
    const signed = await db.storage
      .from("material-lists")
      .createSignedUrl(data.storage_path, 60, { download: data.name });
    if (signed.error) throw signed.error;
    return new Response(null, {
      status: 303,
      headers: {
        Location: signed.data.signedUrl,
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
