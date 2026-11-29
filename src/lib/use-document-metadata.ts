"use client";
import { useEffect } from "react";
import { useTranslation } from "./use-translation";
import { translate } from "./i18n";
import { business } from "./config";

/** Localize the browser tab and description while retaining the static server SEO metadata. */
export function useDocumentMetadata(title: string, description?: string) {
  const {language} = useTranslation();
  const localizedTitle = `${translate(title, language)} | ${translate(business.name, language)}`;
  const localizedDescription = description
    ? translate(description, language)
    : undefined;
  useEffect(() => {
    document.title = localizedTitle;
    if (localizedDescription)
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", localizedDescription);
  }, [localizedTitle, localizedDescription]);
}
