"use client";
import { useEffect } from "react";
import { useStoreSelector } from "@/lib/store";
import { translate } from "@/lib/i18n";

/** Browser validation popovers otherwise follow the browser UI language, not the page language. */
export function LocalizedValidation() {
  const language = useStoreSelector((state) => state.language);
  useEffect(() => {
    const clear = (event: Event) => {
      const field = event.target;
      if (
        field instanceof HTMLInputElement ||
        field instanceof HTMLTextAreaElement ||
        field instanceof HTMLSelectElement
      ) {
        if (field.dataset.localizedValidity) {
          field.setCustomValidity("");
          delete field.dataset.localizedValidity;
        }
      }
    };
    const invalid = (event: Event) => {
      const field = event.target;
      if (
        language !== "ne" ||
        !(
          field instanceof HTMLInputElement ||
          field instanceof HTMLTextAreaElement ||
          field instanceof HTMLSelectElement
        )
      )
        return;
      const validity = field.validity;
      const message = validity.valueMissing
        ? "यो विवरण भर्नुहोस्।"
        : validity.tooShort && "minLength" in field
          ? `कम्तीमा ${translate(field.minLength, "ne")} अक्षर लेख्नुहोस्।`
          : validity.rangeUnderflow && "min" in field
            ? `कम्तीमा ${translate(field.min, "ne")} राख्नुहोस्।`
            : validity.rangeOverflow && "max" in field
              ? `${translate(field.max, "ne")} भन्दा बढी नराख्नुहोस्।`
              : validity.typeMismatch
                ? "सही ढाँचामा विवरण लेख्नुहोस्।"
                : validity.stepMismatch
                  ? "मिल्ने परिमाण राख्नुहोस्। बोरा र थानको संख्या पूर्ण अंकमा राख्नुहोस्।"
                  : "कृपया सही विवरण राख्नुहोस्।";
      field.setCustomValidity(message);
      field.dataset.localizedValidity = "true";
    };
    document.addEventListener("invalid", invalid, true);
    document.addEventListener("input", clear, true);
    document.addEventListener("change", clear, true);
    return () => {
      document.removeEventListener("invalid", invalid, true);
      document.removeEventListener("input", clear, true);
      document.removeEventListener("change", clear, true);
      document
        .querySelectorAll<HTMLInputElement>("[data-localized-validity]")
        .forEach((field) => {
          field.setCustomValidity("");
          delete field.dataset.localizedValidity;
        });
    };
  }, [language]);
  return null;
}
