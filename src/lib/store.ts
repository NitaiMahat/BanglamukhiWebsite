"use client";
import { useSyncExternalStore } from "react";
import { products } from "./products";
import { validQuantity } from "./commerce";
import type { BasketItem, Product, Quotation, QuoteLine } from "./types";
import { CATALOG_VERSION, migrateCatalog } from "./catalog-migration";
import { trackBusinessEvent } from "./conversion-tracking";
import {
  detectLanguage,
  isLanguage,
  LANGUAGE_KEY,
  type Language,
} from "./locale";
type State = {
  products: Product[];
  basket: BasketItem[];
  quotes: Quotation[];
  language: "en" | "ne";
  toast: string;
  storageError: boolean;
};
const initial: State = {
  products,
  basket: [],
  quotes: [],
  language: "en",
  toast: "",
  storageError: false,
};
let state = initial;
let hydrated = false;
let preference: Language | null = null;
const listeners = new Set<() => void>();
const KEY = "bangalamukhi-demo-v1";
function getSnapshot() {
  if (typeof window !== "undefined" && !hydrated) {
    hydrated = true;
    try {
      const chosen = localStorage.getItem(LANGUAGE_KEY);
      preference = isLanguage(chosen) ? chosen : null;
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (
          Array.isArray(saved.products) &&
          Array.isArray(saved.basket) &&
          Array.isArray(saved.quotes) &&
          saved.products.every(
            (p: Product) =>
              typeof p.id === "string" &&
              typeof p.price === "number" &&
              p.price >= 0 &&
              Array.isArray(p.variants),
          ) &&
          saved.basket.every(
            (b: BasketItem) =>
              typeof b.productId === "string" && typeof b.quantity === "number",
          ) &&
          saved.quotes.every(
            (q: Quotation) =>
              typeof q.id === "string" &&
              Array.isArray(q.items) &&
              Array.isArray(q.history),
          )
        ) {
          // Older versions saved the selection in the commerce record.
          if (
            !preference &&
            !saved.languageSource &&
            isLanguage(saved.language)
          )
            preference = saved.language;
          state = {
            ...initial,
            ...saved,
            products: migrateCatalog(saved.products, saved.catalogVersion),
            toast: "",
            storageError: false,
            language: preference || "en",
          };
        }
      }
      if (preference) state = { ...state, language: preference };
    } catch {
      state = { ...initial, language: preference || "en", storageError: true };
    }
  }
  return state;
}
function update(next: Partial<State>, persist = true) {
  state = { ...getSnapshot(), ...next };
  try {
    const { products, basket, quotes, language } = state;
    if (
      persist &&
      ("products" in next ||
        "basket" in next ||
        "quotes" in next ||
        "language" in next)
    )
      localStorage.setItem(
        KEY,
        JSON.stringify({
          products,
          basket,
          quotes,
          language,
          catalogVersion: CATALOG_VERSION,
          languageSource: preference ? "manual" : "automatic",
        }),
      );
  } catch {
    state = { ...state, storageError: true };
  }
  listeners.forEach((fn) => fn());
}
function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== LANGUAGE_KEY && event.key !== null)
    return;
  hydrated = false;
  state = initial;
  getSnapshot();
  if (!preference) update({ language: browserLanguage() }, false);
  listeners.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}
export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, () => initial);
}
export function useStoreSelector<T>(selector: (state: State) => T) {
  return useSyncExternalStore(
    subscribe,
    () => selector(getSnapshot()),
    () => selector(initial),
  );
}
export const notify = (toast: string) => update({ toast });
export function replacePublicCatalog(products: Product[]) {
  const s = getSnapshot();
  update({ products, basket: s.basket.filter(b => products.some(p => p.id === b.productId)) }, false);
}
export function setLanguage(language: Language) {
  preference = language;
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    /* Session selection still works without storage. */
  }
  update({ language });
}
function browserLanguage() {
  let timeZone = "";
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    /* Browser language remains available. */
  }
  return detectLanguage({ languages: navigator.languages, timeZone });
}
export function initializeLanguage() {
  getSnapshot();
  if (preference) return;
  const fallback = browserLanguage();
  update({ language: fallback }, false);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);
  fetch("/api/locale", { signal: controller.signal, cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) return;
      const result = await response.json();
      if (!preference && result.country === "NP")
        update({ language: "ne" }, false);
    })
    .catch(() => {
      /* Offline or unsupported hosting: retain the browser fallback. */
    })
    .finally(() => clearTimeout(timeout));
  return () => {
    clearTimeout(timeout);
    controller.abort();
  };
}
export function addToBasket(
  product: Product,
  quantity = 1,
  variant = product.variants[0],
) {
  trackBusinessEvent("material_added");
  const current = getSnapshot();
  const existing = current.basket.find(
    (b) => b.productId === product.id && b.variant === variant,
  );
  const next = (existing?.quantity || 0) + quantity;
  if (!validQuantity(next, product.unit)) {
    notify("Enter a valid quantity within 100,000 units.");
    return;
  }
  if (product.availability === "unavailable") {
    notify("This material is unavailable in the demo. Ask about alternatives.");
    return;
  }
  update({
    basket: existing
      ? current.basket.map((b) =>
          b === existing ? { ...b, quantity: next } : b,
        )
      : [...current.basket, { productId: product.id, quantity, variant }],
    toast: `${product.name} added to My list. Open My list to ask for a price.`,
  });
}
export function setQuantity(id: string, variant: string, quantity: number) {
  const s = getSnapshot(),
    p = s.products.find((p) => p.id === id);
  if (!p || !validQuantity(quantity, p.unit)) {
    notify("Please enter a valid quantity.");
    return;
  }
  update({
    basket: s.basket.map((b) =>
      b.productId === id && b.variant === variant ? { ...b, quantity } : b,
    ),
  });
}
export function removeItem(id: string, variant: string) {
  update({
    basket: getSnapshot().basket.filter(
      (b) => !(b.productId === id && b.variant === variant),
    ),
  });
}
export function clearBasket() { update({ basket: [] }); }
export function basketLines(): QuoteLine[] {
  const s = getSnapshot();
  return s.basket.flatMap((b) => {
    const p = s.products.find((p) => p.id === b.productId);
    return p ? [{ ...b, name: p.name, unit: p.unit, price: p.price }] : [];
  });
}
export function saveQuote(quote: Quotation, clear = false) {
  const s = getSnapshot();
  update({
    quotes: s.quotes.some((q) => q.id === quote.id)
      ? s.quotes.map((q) => (q.id === quote.id ? quote : q))
      : [quote, ...s.quotes],
    ...(clear ? { basket: [] } : {}),
    toast:
      quote.status === "pending"
        ? "Sample request saved on this device. It has not been sent to the shop."
        : `Request ${quote.id}: ${quote.status}.`,
  });
}
export function saveProduct(product: Product) {
  const s = getSnapshot();
  update({
    products: s.products.some((p) => p.id === product.id)
      ? s.products.map((p) => (p.id === product.id ? product : p))
      : [product, ...s.products],
    toast: "Product saved in this browser.",
  });
}
export function deleteProduct(id: string) {
  const s = getSnapshot();
  update({
    products: s.products.filter((p) => p.id !== id),
    basket: s.basket.filter((b) => b.productId !== id),
    toast: "Product removed from the demo catalog.",
  });
}
