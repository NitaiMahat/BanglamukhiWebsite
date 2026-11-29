import { timingSafeEqual } from "node:crypto";
import { apiError, hash } from "@/lib/backend";
import { InputError } from "@/lib/business-domain";
import { dispatchNotifications } from "@/lib/notifications";
export async function POST(request:Request) {
  try {
    const expected=process.env.NOTIFICATION_CRON_SECRET;
    const supplied=request.headers.get("authorization")?.replace(/^Bearer /,"")||"";
    if(!expected||!timingSafeEqual(Buffer.from(hash(expected)),Buffer.from(hash(supplied)))) throw new InputError("Unauthorized.",401);
    return Response.json(await dispatchNotifications(),{headers:{"Cache-Control":"no-store"}});
  }catch(error){return apiError(error);}
}
