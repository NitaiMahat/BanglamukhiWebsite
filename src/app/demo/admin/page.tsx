import { notFound } from "next/navigation";
import { Admin } from "@/components/admin";
export const metadata={title:"Local demo dashboard",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default function Page(){if(process.env.NODE_ENV==="production"||process.env.ENABLE_LOCAL_DEMO!=="true")notFound();return <><div className="notice">LOCAL DEMO · Synthetic records only</div><Admin/></>;}
