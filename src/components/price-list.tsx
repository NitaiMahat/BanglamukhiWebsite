"use client";
import { useState } from "react";
import Link from "@/components/site-link";
import { Plus } from "lucide-react";
import { useTranslation } from "@/lib/use-translation";
import { useCatalogProducts } from "./business-provider";
import { verifiedPrice,priceLabel } from "@/lib/public-pricing";
import { productMatcher } from "@/lib/catalog-search";
import { addToBasket } from "@/lib/store";
export function PriceList(){
  const {tr,language,money,dateLabel}=useTranslation();const t=(en:string,ne:string)=>language==="ne"?ne:en;const products=useCatalogProducts();const [search,setSearch]=useState("");const matches=productMatcher(search);
  return <div className="container price-page"><p className="notice">{t("Public prices appear only when verified by the shop. Otherwise, ask for a current quotation. Availability, taxes and transport are confirmed separately.","पसलले पुष्टि गरेको मूल्य मात्र सार्वजनिक हुन्छ। अरू अवस्थामा हालको मूल्य प्रस्ताव माग्नुहोस्। उपलब्धता, कर र ढुवानी छुट्टै पुष्टि हुन्छन्।")}</p><label className="field">{tr("Search price list")}<input value={search} onChange={e=>setSearch(e.target.value)} placeholder={tr("Search material or brand…")}/></label><div className="table-scroll"><table><thead><tr><th>{tr("Material")}</th><th>{tr("Brand")}</th><th>{t("Current price","हालको मूल्य")}</th><th>{t("Price verified","मूल्य पुष्टि")}</th><th>{tr("Quotation")}</th></tr></thead><tbody>{products.filter(matches).map(p=><tr key={p.id}><td><Link href={`/products/${p.slug}`}>{tr(p.name)}</Link><small>{tr(p.variants[0])}</small></td><td>{p.brand}</td><td>{verifiedPrice(p)?`${money(p.price)} / ${tr(p.unit)}`:tr(priceLabel(p))}</td><td>{verifiedPrice(p)?dateLabel(p.updated):"—"}</td><td><button className="icon-btn" aria-label={tr("Add {v0} to quotation",{v0:p.name})} onClick={()=>addToBasket(p)} disabled={p.availability==="unavailable"}><Plus size={18}/></button></td></tr>)}</tbody></table></div><Link className="btn" href="/quotation">{t("Request a quotation","मूल्य प्रस्ताव माग्नुहोस्")}</Link></div>;
}
