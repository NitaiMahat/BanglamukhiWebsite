import type { Product } from "./types";
export function verifiedPrice(product:Product){return product.priceVerified===true&&product.pricingMode==="verified"&&Number.isFinite(product.price)&&product.price>=0;}
export function priceLabel(product:Product){return product.pricingMode==="bulk"?"Request bulk quotation":product.pricingMode==="unavailable"?"Price temporarily unavailable":"Request current price";}
