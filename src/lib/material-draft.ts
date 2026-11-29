"use client";
import { useSyncExternalStore } from "react";
import { materialItems, type MaterialItem } from "./business-domain";
type Draft = {
  items: MaterialItem[];
  requirements: string;
  specifications: Record<string, string>;
};
const empty: Draft = { items: [], requirements: "", specifications: {} };
let snapshot = empty,
  loaded = false;
const listeners = new Set<() => void>();
const KEY = "be-material-draft-v1";
function read() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (
        v &&
        Array.isArray(v.items) &&
        typeof v.requirements === "string" &&
        v.items.length <= 100
      )
        snapshot = {
          ...empty,
          ...v,
          items: materialItems(v.items),
          specifications:
            v.specifications && typeof v.specifications === "object"
              ? Object.fromEntries(
                  Object.entries(v.specifications).filter(
                    ([, value]) => typeof value === "string",
                  ),
                )
              : {},
        };
    } catch {
      /* In-memory draft remains usable. */
    }
  }
  return snapshot;
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function useMaterialDraft() {
  return useSyncExternalStore(subscribe, read, () => empty);
}
export function updateMaterialDraft(patch: Partial<Draft>) {
  snapshot = { ...read(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {
    /* The form works when storage is unavailable. */
  }
  listeners.forEach((f) => f());
}
export function addCustomMaterials(items: MaterialItem[]) {
  updateMaterialDraft({ items: [...read().items, ...items].slice(0, 100) });
}
export function clearMaterialDraft() {
  updateMaterialDraft(empty);
}
