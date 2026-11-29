import type { Metadata } from "next";
import { StaffDashboard } from "@/components/staff-dashboard";
import { backendConfigured } from "@/lib/backend";
export const metadata:Metadata={title:"Staff workspace",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default function Page(){return <StaffDashboard configured={backendConfigured()}/>;}
