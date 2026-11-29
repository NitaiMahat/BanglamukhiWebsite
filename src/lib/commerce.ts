import type { QuoteLine, Quotation } from "./types";
export const MAX_QUANTITY = 100000;
export const sellingUnits = [
  "kg",
  "bag",
  "piece",
  "meter",
  "cubic meter",
  "sq ft",
  "set",
  "roll",
  "visit",
];
export const allowsFractionalQuantity = (unit: string) =>
  ["kg", "meter", "cubic meter", "sq ft"].includes(unit);
export function validQuantity(q: number, unit: string) {
  return (
    Number.isFinite(q) &&
    q > 0 &&
    q <= MAX_QUANTITY &&
    (allowsFractionalQuantity(unit)
      ? Math.round(q * 100) === q * 100 ||
        Math.abs(Math.round(q * 100) - q * 100) < 0.00001
      : Number.isInteger(q))
  );
}
export function validateOffer(lines: QuoteLine[], offer: number) {
  if (!lines.length) return "Add at least one material to your quotation.";
  if (
    lines.some(
      (l) =>
        !validQuantity(l.quantity, l.unit) ||
        !Number.isFinite(l.price) ||
        l.price <= 0,
    )
  )
    return "Enter a valid quantity (up to 100,000; whole units for bags and pieces).";
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  if (!Number.isFinite(offer) || offer < total * 0.5 || offer > total)
    return "Your offer must be between 50% and 100% of the listed total.";
  return null;
}
export const roundMoney = (n: number) => Math.round(n * 100) / 100;
export function transitionQuote(
  q: Quotation,
  action:
    "accept" | "reject" | "counter" | "customer-accept" | "customer-reject",
  counter?: number,
): Quotation {
  const valid =
    (q.status === "pending" &&
      ["accept", "reject", "counter"].includes(action)) ||
    (q.status === "countered" &&
      ["customer-accept", "customer-reject", "reject"].includes(action));
  if (!valid)
    throw new Error(
      "This quotation has already changed. Refresh and try again.",
    );
  if (
    action === "counter" &&
    (!counter ||
      !Number.isFinite(counter) ||
      counter <= 0 ||
      counter > q.originalTotal)
  )
    throw new Error("Enter a valid counteroffer within the original total.");
  const status =
    action === "counter"
      ? "countered"
      : ["accept", "customer-accept"].includes(action)
        ? "confirmed"
        : "rejected";
  return {
    ...q,
    status,
    counterTotal: action === "counter" ? counter : q.counterTotal,
    history: [
      ...q.history,
      {
        message:
          action === "counter"
            ? `Supplier counteroffer: NPR ${counter}`
            : action.startsWith("customer")
              ? `Customer ${status === "confirmed" ? "accepted" : "rejected"} counteroffer`
              : `Supplier ${status === "confirmed" ? "accepted" : "rejected"} offer`,
        at: new Date().toISOString(),
      },
    ],
  };
}
