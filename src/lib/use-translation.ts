"use client";
import { useStoreSelector } from "./store";
import { translate, money, dateTime, number } from "./i18n";
import { useRouteLanguage } from "./language-context";

export function useTranslation() {
  const preferredLanguage = useStoreSelector((state) => state.language);
  const routeLanguage=useRouteLanguage();
  const language=routeLanguage||preferredLanguage;
  return {
    language,
    tr: (
      value: string | number | null | undefined,
      params?: Record<string, string | number | null | undefined>,
    ) => translate(value, language, params),
    money: (value: number) => money(value, language),
    dateLabel: (value: string) => dateTime(value, language, true),
    dateTime: (value: string, dateOnly = false) =>
      dateTime(value, language, dateOnly),
    number: (value: number, maximumFractionDigits = 2) =>
      number(value, language, maximumFractionDigits),
  };
}
