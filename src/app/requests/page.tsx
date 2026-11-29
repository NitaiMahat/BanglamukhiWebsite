import type { Metadata } from "next";
import { RequestStatus } from "@/components/request-status";
export const metadata:Metadata={title:"Request status",robots:{index:false,follow:false}};
export default function Page(){return <RequestStatus/>;}
