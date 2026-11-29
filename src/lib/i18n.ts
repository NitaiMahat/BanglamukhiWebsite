import messages from "./translations/messages.json";
import catalog from "./translations/catalog.json";
import { normalizeDigits, type Language } from "./locale";

const dictionary: Record<string, string> = Object.fromEntries(
  Object.entries({ ...messages, ...catalog }).map(([key, text]) => [
    key.trim().replace(/\s+/g, " "),
    text,
  ]),
);
const digits = (text: string) =>
  text.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
const numberFormats = new Map<number, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();
export function registerTranslations(messages: Record<string, string>) {
  for (const [key, text] of Object.entries(messages))
    dictionary[key.trim().replace(/\s+/g, " ")] = text;
}
export function number(
  value: number,
  language: Language,
  maximumFractionDigits = 2,
) {
  let formatter = numberFormats.get(maximumFractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-NP", { maximumFractionDigits });
    numberFormats.set(maximumFractionDigits, formatter);
  }
  const formatted = formatter.format(value);
  return language === "ne" ? digits(formatted) : formatted;
}
export function money(value: number, language: Language = "en") {
  return `${language === "ne" ? "रु." : "Rs."} ${number(value, language)}`;
}
export function dateTime(
  value: string,
  language: Language = "en",
  dateOnly = false,
) {
  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00Z` : value,
  );
  if (!Number.isFinite(date.getTime())) return "—";
  const formatKey = `${language}-${dateOnly}`;
  let formatter = dateFormats.get(formatKey);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: language === "ne" ? "2-digit" : "short",
      year: "numeric",
      timeZone: "Asia/Kathmandu",
      ...(!dateOnly
        ? ({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" } as const)
        : {}),
    });
    dateFormats.set(formatKey, formatter);
  }
  if (language === "ne") {
    const parts = formatter.formatToParts(date);
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((item) => item.type === type)?.value || "";
    const months = [
      "जनवरी",
      "फेब्रुअरी",
      "मार्च",
      "अप्रिल",
      "मे",
      "जुन",
      "जुलाई",
      "अगस्ट",
      "सेप्टेम्बर",
      "अक्टोबर",
      "नोभेम्बर",
      "डिसेम्बर",
    ];
    return digits(
      `${part("day")} ${months[Number(part("month")) - 1]} ${part("year")}${dateOnly ? "" : `, ${part("hour")}:${part("minute")}`}`,
    );
  }
  return formatter.format(date);
}

export function translate(
  value: string | number | null | undefined,
  language: Language,
  params?: Record<string, string | number | null | undefined>,
): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return number(value, language);
  const key = value.trim().replace(/\s+/g, " ");
  if (!key) return value;
  let text =
    language === "ne" ? (dictionary[key] ?? localizeMaterialText(key)) : value;
  if (params)
    text = text.replace(/\{(\w+)\}/g, (token, name: string) =>
      name in params ? translate(params[name], language) : token,
    );
  if (language === "ne" && /[\u0900-\u097f]/.test(text))
    text = text.replace(
      /(?<![A-Za-z\d-])\d+(?:\.\d+)?(?![A-Za-z\d-])/g,
      digits,
    );
  return language === "ne"
    ? `${value.match(/^\s*/)?.[0] || ""}${text}${value.match(/\s*$/)?.[0] || ""}`
    : text;
}

function localizeMaterialText(text: string): string {
  if (/^[\d\s.,%]+$/.test(text)) return digits(text);
  if (text.includes(", ")) {
    const pieces = text.split(", ");
    const translated = pieces.map((piece) => translate(piece, "ne"));
    if (translated.every((piece, index) => piece !== pieces[index]))
      return translated.join(", ");
  }
  const suffix =
    " Explore our sample selection and discuss your project with Rabi Mahat.";
  if (text.endsWith(suffix))
    return `${translate(text.slice(0, -suffix.length), "ne")} हाम्रो नमुना सामग्री हेर्नुहोस् र आफ्नो परियोजनाबारे रवि महतसँग कुरा गर्नुहोस्।`;
  const customDescription =
    ". Request a quotation for your project. Demo product.";
  if (text.endsWith(customDescription))
    return `${translate(text.slice(0, -customDescription.length), "ne")}। आफ्नो कामका लागि मूल्य विवरण माग्नुहोस्। यो नमुना सामग्री हो।`;
  const firstDescription =
    " for residential and commercial construction projects. Request a quotation from our Thaiba team for your required quantity and delivery arrangements. Representative image; confirm the exact specification before ordering.";
  if (text.endsWith(firstDescription))
    return `${translate(text.slice(0, -firstDescription.length), "ne")} घर तथा व्यावसायिक निर्माणका लागि। आवश्यक परिमाण र डेलिभरीबारे थाइबाको हाम्रो टोलीसँग मूल्य विवरण माग्नुहोस्। तस्वीर नमुना हो; अर्डरअघि सही विवरण पुष्टि गर्नुहोस्।`;
  const extraDescription =
    " is an illustrative demo catalog example. Confirm whether this item or service can be sourced, along with the exact specification, final price and delivery arrangements, with Rabi Mahat. Product-type sample image; exact brand, size and finish may differ.";
  if (text.endsWith(extraDescription))
    return `${translate(text.slice(0, -extraDescription.length), "ne")} नमुना सूचीको उदाहरण हो। यो सामान वा सेवा उपलब्ध गराउन सकिन्छ कि सकिँदैन भन्ने, सही विवरण, अन्तिम मूल्य र डेलिभरी रवि महतसँग पुष्टि गर्नुहोस्। तस्वीर सो प्रकारको सामग्रीको नमुना हो; ब्रान्ड, साइज र बनावट फरक हुन सक्छ।`;
  if (text.startsWith("Sample photo: "))
    return `नमुना तस्वीर: ${translate(text.slice(14), "ne")}`;
  if (text.startsWith("Supplier counteroffer: NPR "))
    return `पसलको नयाँ मूल्य प्रस्ताव: रु. ${digits(text.slice("Supplier counteroffer: NPR ".length))}`;
  if (text.startsWith("Product reference published by "))
    return `तस्वीर प्रकाशित गर्ने स्रोत: ${text.slice("Product reference published by ".length)}`;
  const minimum = text.match(
    /^This offer is below the minimum acceptable total of NPR ([\d.]+)\.$/,
  );
  if (minimum)
    return `यो प्रस्ताव स्वीकार गर्न मिल्ने न्यूनतम कुल रकम रु. ${digits(minimum[1])} भन्दा कम छ।`;
  if (/^Request BE-/.test(text))
    return text
      .replace("Request", "अनुरोध")
      .replace(
        /(pending|countered|confirmed|rejected)\.$/,
        (_, status: string) => `${translate(status, "ne")}।`,
      );
  const added = " added to My list. Open My list to ask for a price.";
  if (text.endsWith(added))
    return `${translate(text.slice(0, -added.length), "ne")} मेरो सूचीमा थपियो। मूल्य सोध्न ‘मेरो सूची’ खोल्नुहोस्।`;
  if (text.startsWith("/ ")) return `/ ${translate(text.slice(2), "ne")}`;
  // Preserve standard product acronyms and measurements while translating their units.
  if (
    /^[\d\s.,×·/–%²³+-]*(?:mm|cm|m|kg|g|L|ml|inch|gauge|ft|micron|liters|litres|bar|bulk|layer|layers|pair|pieces?|bags?|meters?|roll|set|standard|mixed|natural|grey|white|red|black|blue|green|assorted|pack|watt|W|V|A|kW|KVA|kVA|HP|sq ft)[\w\s.,×·/–%²³+-]*$/i.test(
      text,
    )
  ) {
    return text.replace(
      /(?<![a-z])(sq ft|cubic meter|mm|cm|kg|ml|inch|gauge|liters|litres|layers|layer|pieces|piece|meters|meter|bags|bag|bulk|pair|roll|set|micron|standard|mixed|natural|grey|white|red|black|blue|green|assorted|pack|ft|m|g|L)(?![a-z])/gi,
      (unit, offset: number, source: string) =>
        `${/\d/.test(source[offset - 1] || "") ? " " : ""}${dictionary[unit] || dictionary[unit.toLowerCase()] || unit}`,
    );
  }
  return text;
}

/** Search both languages without changing canonical catalog identifiers or stored values. */
export function matchesSearch(text: string, query: string) {
  const haystack = normalizeDigits(
    `${text} ${translate(text, "ne")}`,
  ).toLocaleLowerCase();
  return normalizeDigits(query.trim())
    .toLocaleLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export function localizeNotes(value: string, language: Language) {
  // Translate only the system-added line; customer-entered text stays exactly as entered.
  return value
    .split("\n")
    .map((line) =>
      line === "Please help me confirm the sizes or quantities."
        ? translate(line, language)
        : line,
    )
    .join("\n");
}
