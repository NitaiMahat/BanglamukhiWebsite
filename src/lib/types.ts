export type Category = {
  slug: string;
  name: string;
  short: string;
  image: string;
  text: string;
  group: string;
};
export type Product = {
  nameNe?: string;
  aliases?: string[];
  pricingMode?: "verified" | "request" | "bulk" | "unavailable";
  priceVerified?: boolean;
  availability?: "contact" | "available" | "unavailable";
  publicationStatus?: "draft" | "published" | "archived";
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  image: string;
  price: number;
  unit: string;
  variants: string[];
  specifications: Record<string, string>;
  stock: number;
  updated: string;
  description: string;
};
export type BasketItem = {
  productId: string;
  quantity: number;
  variant: string;
};
export type QuoteLine = BasketItem & {
  name: string;
  unit: string;
  price: number;
};
export type QuoteStatus = "pending" | "countered" | "confirmed" | "rejected";
export type Quotation = {
  kind?: "price-request" | "offer";
  id: string;
  created: string;
  items: QuoteLine[];
  originalTotal: number;
  offeredTotal: number;
  counterTotal?: number;
  status: QuoteStatus;
  customer: string;
  phone: string;
  address: string;
  notes: string;
  attachment?: { name: string; size: number; type: string };
  history: { message: string; at: string }[];
};
export type Margin = { cost: number; minimum: number };
