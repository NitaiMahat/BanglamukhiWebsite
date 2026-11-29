"use client";
import { createContext, useContext, useEffect } from "react";
import type { Language } from "./locale";
import { setLanguage } from "./store";
import {usePathname} from "next/navigation";
const LanguageContext = createContext<Language | null>(null);
export function useRouteLanguage() {
  return useContext(LanguageContext);
}
export function LanguageProvider({
  language,
  children,
}: {
  language: Language | null;
  children: React.ReactNode;
}) {
  const path=usePathname();
  const activeLanguage=path===null?language:/^\/ne(?:\/|$)/.test(path)?"ne":null;
  useEffect(() => {
    if (activeLanguage) setLanguage(activeLanguage);
  }, [activeLanguage]);
  return (
    <LanguageContext.Provider value={activeLanguage}>
      {children}
    </LanguageContext.Provider>
  );
}
