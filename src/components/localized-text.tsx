"use client";
import { useTranslation } from "@/lib/use-translation";
export function LocalizedText({ text }: { text: string }) {
  const { tr } = useTranslation();
  return <>{tr(text)}</>;
}
