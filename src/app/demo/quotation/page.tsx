import { notFound } from "next/navigation";
import { QuotationPage } from "@/components/quotation";
export const metadata={title:"Local demo quotations",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default function Page(){if(process.env.NODE_ENV==="production"||process.env.ENABLE_LOCAL_DEMO!=="true")notFound();return <><div className="notice">LOCAL DEMO · Synthetic records only</div><QuotationPage/></>;}
