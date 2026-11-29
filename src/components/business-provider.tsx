"use client";
import { createContext, useContext, useEffect } from "react";
import {
  defaultBusinessSettings,
  type PublicBusinessSettings,
} from "@/lib/business-settings";
import type { Product } from "@/lib/types";
import { replacePublicCatalog } from "@/lib/store";
import { products as exampleProducts } from "@/lib/products";
const BusinessContext = createContext(defaultBusinessSettings);
const CatalogContext = createContext<Product[]>(exampleProducts);
export function useBusiness() {
  return useContext(BusinessContext);
}
export function useCatalogProducts() {
  return useContext(CatalogContext);
}
export function BusinessProvider({
  settings,
  products,
  children,
}: {
  settings: PublicBusinessSettings;
  products: Product[];
  children: React.ReactNode;
}) {
  useEffect(() => replacePublicCatalog(products), [products]);
  return (
    <BusinessContext.Provider value={settings}>
      <CatalogContext.Provider value={products}>
        {children}
      </CatalogContext.Provider>
    </BusinessContext.Provider>
  );
}
