import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { MaterialList } from "@/components/material-list";
export const metadata:Metadata={title:"Request a construction material quotation",description:"Send a material list, handwritten photo or BOQ to Bangalamukhi Enterprises in Thaiba, Godawari, Lalitpur. No account needed.",alternates: languageAlternates("/quotation")};
export default function Page(){return <MaterialList/>;}
