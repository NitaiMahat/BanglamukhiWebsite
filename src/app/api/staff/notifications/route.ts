import { apiError, mutationOrigin, requireStaff } from "@/lib/backend";
import { dispatchNotifications } from "@/lib/notifications";
export async function POST(request: Request) {
  try {
    mutationOrigin(request);
    await requireStaff(true);
    return Response.json(await dispatchNotifications(), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    return apiError(e);
  }
}
