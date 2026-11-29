import { languageAlternates } from "@/lib/localized-routes";
import type {Metadata} from "next";
import { ContractorContent } from "@/components/contractor-content";
export const metadata:Metadata={title:"Contractor & bulk material quotations in Thaiba",description:"Contractors, builders, masons and plumbers: discuss project material lists, BOQs and repeat supply requirements in Thaiba, Godawari, Lalitpur.",alternates: languageAlternates("/contractors")};
export default function Page(){return <ContractorContent/>;}
