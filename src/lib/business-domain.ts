import { normalizeDigits } from "./locale";

export const inquiryStatuses = [
  "new",
  "contacted",
  "preparing",
  "quoted",
  "follow_up",
  "won",
  "completed",
  "lost",
  "cancelled",
] as const;
export type InquiryStatus = (typeof inquiryStatuses)[number];
export const inquirySources = [
  "direct",
  "google",
  "google_maps",
  "facebook",
  "instagram",
  "tiktok",
  "referral",
  "qr",
  "shop",
  "phone",
  "contractor_outreach",
  "former_customer",
  "other",
  "unknown",
] as const;
export const customerTypes = [
  "homeowner",
  "contractor",
  "builder",
  "mason",
  "plumber",
  "retail",
  "other",
] as const;
export type MaterialItem = {
  productId?: string;
  name: string;
  quantity: number | null;
  unit: string;
  specification: string;
};
export type Attribution = {
  source: (typeof inquirySources)[number];
  campaign: string;
  medium: string;
};
export type InquiryInput = {
  name: string;
  phone: string;
  kind: string;
  preferredContact: string;
  customerType: string;
  requirements: string;
  location: string;
  purchaseDate: string;
  delivery: string;
  notes: string;
  consent: boolean;
  marketingConsent: boolean;
  items: MaterialItem[];
  attribution: Attribution;
};
export class InputError extends Error {
  constructor(
    message: string,
    public status = 422,
  ) {
    super(message);
  }
}
export function textField(
  value: unknown,
  max: number,
  label: string,
  min = 0,
): string {
  if (
    typeof value !== "string" ||
    value.trim().length < min ||
    value.length > max ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)
  )
    throw new InputError(`Check ${label}.`);
  return value.trim();
}
export function phoneNumber(value: unknown, required = true): string {
  const raw = normalizeDigits(textField(value, 25, "phone number"));
  if (!raw && !required) return "";
  if (!/^[+\d ()-]{7,25}$/.test(raw))
    throw new InputError("Enter a valid phone number.");
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 10) digits = `977${digits}`;
  if (digits.length < 7 || digits.length > 15)
    throw new InputError("Enter a valid phone number.");
  return `+${digits}`;
}
export function validUUID(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}
const units = [
  "bags",
  "pieces",
  "kg",
  "meters",
  "feet",
  "bundles",
  "liters",
  "sq ft",
  "m³",
  "other",
];
export function materialItems(value: unknown): MaterialItem[] {
  if (!Array.isArray(value) || value.length > 100)
    throw new InputError("A list can contain up to 100 materials.");
  return value.map((v) => {
    if (!v || typeof v !== "object")
      throw new InputError("Check your material list.");
    const name = textField(v.name, 200, "material name", 1);
    const unit = textField(v.unit, 25, "unit", 1);
    const quantity =
      v.quantity === null || v.quantity === "" ? null : Number(v.quantity);
    if (
      quantity !== null &&
      (!Number.isFinite(quantity) ||
        quantity <= 0 ||
        quantity > 100000 ||
        (["bags", "pieces", "bundles"].includes(unit) &&
          !Number.isInteger(quantity)))
    )
      throw new InputError(
        "Check material quantities; counted units need whole numbers.",
      );
    return {
      name,
      unit,
      quantity,
      specification: textField(v.specification ?? "", 500, "specification"),
      ...(v.productId
        ? { productId: textField(v.productId, 100, "product identifier") }
        : {}),
    };
  });
}
export const materialUnits = units;
export function validateInquiry(value: unknown, manual = false): InquiryInput {
  if (!value || typeof value !== "object")
    throw new InputError("Check your request.");
  const v = value as Record<string, unknown>;
  const items = materialItems(v.items ?? []);
  const requirements = textField(
    v.requirements ?? "",
    6000,
    "material requirements",
  );
  if (!requirements && !items.length && v.kind !== "attachment")
    throw new InputError(
      "Add materials, describe your requirements, or attach a material list.",
    );
  if (!manual && v.consent !== true)
    throw new InputError("Please agree to be contacted about this request.");
  const date = textField(v.purchaseDate ?? "", 10, "purchase date");
  if (
    date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))
  )
    throw new InputError("Check the purchase date.");
  const a = (v.attribution || {}) as Record<string, unknown>;
  return {
    name: textField(v.name, 120, "name", 2),
    phone: phoneNumber(v.phone ?? "", !manual),
    kind: [
      "single",
      "multiple",
      "bulk",
      "attachment",
      "contractor",
      "general",
    ].includes(String(v.kind))
      ? String(v.kind)
      : "general",
    preferredContact: ["phone", "whatsapp"].includes(String(v.preferredContact))
      ? String(v.preferredContact)
      : "phone",
    customerType: customerTypes.includes(
      v.customerType as (typeof customerTypes)[number],
    )
      ? String(v.customerType)
      : "other",
    requirements,
    location: textField(v.location ?? "", 250, "location"),
    purchaseDate: date,
    delivery: textField(v.delivery ?? "", 500, "delivery requirements"),
    notes: textField(v.notes ?? "", 2000, "notes"),
    consent: v.consent === true || manual,
    marketingConsent: v.marketingConsent === true,
    items,
    attribution: {
      source: inquirySources.includes(
        a.source as (typeof inquirySources)[number],
      )
        ? (a.source as Attribution["source"])
        : "unknown",
      campaign: textField(a.campaign ?? "", 100, "campaign"),
      medium: textField(a.medium ?? "", 80, "campaign medium"),
    },
  };
}
export type QuoteItem = {
  name: string;
  specification: string;
  quantity: number;
  unit: string;
  price: number;
};
export type QuoteInput = {
  items: QuoteItem[];
  discount: number;
  transport: number;
  tax: number;
  taxLabel: string;
  validity: string;
  terms: string;
  notes: string;
  expectedVersion: number;
  state: "draft" | "issued";
};
const money = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export function amount(
  value: unknown,
  label: string,
  max = 1000000000,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > max
  )
    throw new InputError(`Check ${label}.`);
  return money(value);
}
export function validateQuote(value: unknown): QuoteInput {
  const v = value as QuoteInput;
  if (!v || !Array.isArray(v.items) || !v.items.length || v.items.length > 100)
    throw new InputError("Add 1 to 100 quotation items.");
  const items = v.items.map((i) => {
    const quantity = Number(i.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100000)
      throw new InputError("Check quotation quantities.");
    return {
      name: textField(i.name, 200, "material name", 1),
      specification: textField(i.specification ?? "", 500, "specification"),
      unit: textField(i.unit, 25, "unit", 1),
      quantity,
      price: amount(i.price, "unit price", 10000000),
    };
  });
  const tax = amount(v.tax ?? 0, "tax amount");
  const taxLabel = textField(v.taxLabel ?? "", 100, "tax description");
  if (tax > 0 && !taxLabel)
    throw new InputError(
      "Describe the verified tax amount; no tax rate is assumed.",
    );
  const validity = textField(v.validity ?? "", 10, "validity date", 10);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(validity) ||
    Number.isNaN(Date.parse(validity))
  )
    throw new InputError("Check quotation validity.");
  const out: QuoteInput = {
    items,
    discount: amount(v.discount ?? 0, "discount"),
    transport: amount(v.transport ?? 0, "transport"),
    tax,
    taxLabel,
    validity,
    terms: textField(v.terms ?? "", 3000, "terms"),
    notes: textField(v.notes ?? "", 3000, "quotation notes"),
    expectedVersion: Number(v.expectedVersion ?? 0),
    state: v.state === "issued" ? "issued" : "draft",
  };
  if (!Number.isInteger(out.expectedVersion) || out.expectedVersion < 0)
    throw new InputError("Reload the latest quotation.");
  quoteTotals(out);
  return out;
}
export function quoteTotals(
  q: Pick<QuoteInput, "items" | "discount" | "transport" | "tax">,
) {
  const subtotal = money(
    q.items.reduce((s, i) => s + money(i.quantity * i.price), 0),
  );
  if (q.discount > subtotal)
    throw new InputError("Discount cannot exceed the material subtotal.");
  const total = money(subtotal - q.discount + q.transport + q.tax);
  if (total > 1000000000)
    throw new InputError("Quotation exceeds the supported total.");
  return { subtotal, total };
}
export function contribution(
  q: QuoteInput,
  costs: {
    purchase: number;
    transport: number;
    handling: number;
    other: number;
  },
) {
  const { total } = quoteTotals(q);
  return money(
    total -
      q.tax -
      costs.purchase -
      costs.transport -
      costs.handling -
      costs.other,
  );
}
export function attributionFrom(url: string, referrer = ""): Attribution {
  const u = new URL(url);
  const raw = (u.searchParams.get("utm_source") || "").toLowerCase();
  const medium = (u.searchParams.get("utm_medium") || "").slice(0, 80);
  const source =
    medium === "qr"
      ? "qr"
      : inquirySources.includes(raw as Attribution["source"])
        ? (raw as Attribution["source"])
        : /google\./i.test(referrer)
          ? "google"
          : raw
            ? "other"
            : referrer
              ? "referral"
              : "direct";
  return {
    source,
    medium,
    campaign: (u.searchParams.get("utm_campaign") || "").slice(0, 100),
  };
}
