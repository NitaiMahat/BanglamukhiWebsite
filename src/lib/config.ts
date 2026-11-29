export const business = {
  name: "Bangalamukhi Enterprises",
  contact: "Rabi Mahat",
  address: "J8HW+89X, Thaiba, Godawari, Lalitpur, Nepal",
  placeId: "ChIJYdSvlDAX6zkRHqF6hOo_XUo",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=J8HW%2B89X%2C%20Godawari%2C%20Nepal&z=17&output=embed",
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "+9779841233821",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};
export const mapLinks = {
  listing: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${business.name}, ${business.address}`)}&query_place_id=${business.placeId}`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${business.name}, ${business.address}`)}&destination_place_id=${business.placeId}`,
};
export const SAMPLE_DATE = "2026-11-18";
export const brandContent = {
  en: {
    slogan: "Good materials. Clear advice.",
    mission:
      "To make buying construction materials easier by explaining the choices, discussing fair prices, and helping each customer prepare the right material list.",
    vision:
      "To be the local supplier people in Thaiba and Lalitpur turn to for clear information and helpful service.",
    promise:
      "We discuss the price, stock and delivery arrangements with you before you decide.",
  },
  ne: {
    slogan: "गुणस्तरीय सामग्री। स्पष्ट सल्लाह।",
    mission:
      "सामग्रीको छनोट बुझाएर, उचित मूल्यबारे कुराकानी गरेर र आवश्यक सामग्रीको सूची बनाउन सहयोग गरेर खरिद प्रक्रिया सजिलो बनाउने।",
    vision:
      "स्पष्ट जानकारी र सहयोगी सेवाका लागि थाइबा र ललितपुरका ग्राहकले सम्झने स्थानीय आपूर्तिकर्ता बन्ने।",
    promise: "तपाईंले निर्णय गर्नुअघि मूल्य, मौज्दात र डेलिभरीबारे स्पष्ट कुराकानी गर्छौँ।",
  },
};
export const money = (value: number) =>
  `Rs. ${new Intl.NumberFormat("en-NP", { maximumFractionDigits: 2 }).format(value)}`;
export const dateLabel = (value: string) =>
  new Date(value + "T12:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kathmandu",
  });
