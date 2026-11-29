import { notFound } from "next/navigation";
import { backendConfigured, hash, serviceDB } from "@/lib/backend";
import type { QuoteRecord } from "@/lib/business-records";
import { QuoteDocument } from "@/components/quote-document";
export const metadata={title:"Private quotation",robots:{index:false,follow:false},referrer:"no-referrer" as const};
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{token:string}>}){
  const {token}=await params;if(!/^[a-f0-9]{64}$/.test(token)||!backendConfigured())notFound();
  const {data,error}=await serviceDB().from("quotations").select("id,reference,version,state,subtotal,discount,transport,tax,tax_label,total,valid_until,terms,notes,inquiry:inquiries(customer:customers(name)),items:quotation_items(name,specification,quantity,unit,price,line_total,position)").eq("share_hash",hash(token)).in("state",["issued","accepted"]).maybeSingle();
  if(error||!data)notFound();
  const record=data as unknown as QuoteRecord&{inquiry:{customer:{name:string}}};
  return <QuoteDocument quote={record} customer={record.inquiry.customer.name} canReorder/>;
}
