import { redirect, notFound } from "next/navigation";
import { requireStaff } from "@/lib/backend";
import { validUUID } from "@/lib/business-domain";
import type { QuoteRecord } from "@/lib/business-records";
import { QuoteDocument } from "@/components/quote-document";
export const metadata={title:"Print quotation",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{id:string}>}){
  const {id}=await params;if(!validUUID(id))notFound();
  const context=await requireStaff().catch(()=>null);if(!context)redirect("/admin");
  const result=await context.db.from("quotations").select("id,reference,version,state,subtotal,discount,transport,tax,tax_label,total,valid_until,terms,notes,inquiry:inquiries(customer:customers(name)),items:quotation_items(name,specification,quantity,unit,price,line_total,position)").eq("id",id).maybeSingle();
  if(result.error||!result.data)notFound();
  const record=result.data as unknown as QuoteRecord&{inquiry:{customer:{name:string}}};
  return <QuoteDocument quote={record} customer={record.inquiry.customer.name}/>;
}
