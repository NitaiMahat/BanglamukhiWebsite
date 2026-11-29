import { apiError,mutationOrigin,rateLimit,readJson,serviceDB } from "@/lib/backend";
import { inquirySources,InputError,textField } from "@/lib/business-domain";
export async function POST(request:Request){try{
  mutationOrigin(request);await rateLimit(request,"events",500);
  const b=await readJson(request,1000);
  if(!["product_viewed","product_searched","material_added","quotation_started","call_clicked","message_clicked","directions_clicked"].includes(b.event))throw new InputError("Unknown event.");
  const a=b.attribution||{};const source=inquirySources.includes(a.source)?a.source:"unknown";
  const {error}=await serviceDB().from("conversion_events").insert({event:b.event,source,campaign:textField(a.campaign||"",100,"campaign")});if(error)throw error;
  return new Response(null,{status:204});
}catch(e){return apiError(e);}}
