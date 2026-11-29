import { business } from "./config";
export type PublicBusinessSettings = {
  name: string;
  nameNe: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  delivery: string;
  deliveryAreas: string;
  paymentMethods: string;
  brands: string;
  facebook: string;
  instagram: string;
  quotationValidityDays: number;
};
export const defaultBusinessSettings: PublicBusinessSettings = {
  name: business.name,
  nameNe: "बंगलामुखी इन्टरप्राइजेज",
  phone: business.phone,
  whatsapp: business.whatsapp,
  email: business.email,
  address: business.address,
  hours: "",
  delivery: "",
  deliveryAreas: "",
  paymentMethods: "",
  brands: "",
  facebook: "",
  instagram: "",
  quotationValidityDays: 7,
};
