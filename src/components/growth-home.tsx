"use client";
import Link from "@/components/site-link";
import {
  FileImage,
  ClipboardList,
  HardHat,
  MapPin,
  Phone,
  Calculator,
  Layers3,
} from "lucide-react";
import { useTranslation } from "@/lib/use-translation";
import { useBusiness, useCatalogProducts } from "./business-provider";
import { categories } from "@/lib/products";
import { homeCategorySlugs } from "@/lib/expanded-catalog";
import { MaterialHero } from "./material-hero";
import { CategoryCard } from "./category-card";
import { ProductCard } from "./product-card";
import { LocationMap } from "./location-map";
import { HowItWorks } from "./customer-guidance";
export function GrowthHome({ news }: { news: React.ReactNode }) {
  const { language, tr } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const settings = useBusiness(),
    products = useCatalogProducts();
  const stages = [
    [
      "Foundation",
      "जगको काम",
      "cement",
      "Discuss cement, reinforcement and your engineer’s material list.",
      "सिमेन्ट, रड र इन्जिनियरको सामग्री सूचीबारे छलफल गर्नुहोस्।",
    ],
    [
      "Structural construction",
      "संरचनाको काम",
      "steel",
      "Compare required steel sizes and specifications.",
      "चाहिएको रडको साइज र विवरण तुलना गर्नुहोस्।",
    ],
    [
      "Brickwork & masonry",
      "इँटा र गारो",
      "brick",
      "Ask about materials for your masonry work.",
      "गारोको कामका सामग्रीबारे सोध्नुहोस्।",
    ],
    [
      "Plumbing",
      "प्लम्बिङ",
      "pipes",
      "Bring pipe sizes and your plumber’s requirements.",
      "पाइपको साइज र प्लम्बरको आवश्यकता ल्याउनुहोस्।",
    ],
    [
      "Roofing",
      "छानाको काम",
      "roofing",
      "Discuss roofing materials and availability.",
      "छानाका सामग्री र उपलब्धताबारे छलफल गर्नुहोस्।",
    ],
    [
      "Finishing",
      "फिनिसिङ",
      "paint",
      "Explore finishes and fittings for your project.",
      "कामका लागि रङ र फिटिङ हेर्नुहोस्।",
    ],
    [
      "Repairs & renovation",
      "मर्मत र नवीकरण",
      "fittings",
      "A photo can help identify a replacement part.",
      "फोटोले बदल्नुपर्ने पार्ट चिन्न सहयोग गर्छ।",
    ],
  ];
  return (
    <div className="storefront-home">
      <MaterialHero />
      <section className="container material-list-callout">
        <div className="list-callout-icon">
          <FileImage size={34} />
        </div>
        <div>
          <span className="eyebrow">
            {t("A PHOTO. A PDF. A SIMPLE LIST.", "फोटो। PDF। साधारण सूची।")}
          </span>
          <h2>
            {t(
              "Building a house? Send us your material list.",
              "घर बनाउँदै हुनुहुन्छ? सामग्री सूची पठाउनुहोस्।",
            )}
          </h2>
          <p>
            {t(
              "Handwritten notes are welcome. Tell us what you need and where your project is. We’ll discuss brands, quantities and current prices.",
              "हातले लेखेको सूची पनि हुन्छ। चाहिएको सामग्री र कामको ठाउँ बताउनुहोस्। ब्रान्ड, परिमाण र हालको मूल्यबारे छलफल गरौँ।",
            )}
          </p>
        </div>
        <Link className="btn" href="/quotation">
          <ClipboardList size={18} />
          {t("Send a material list", "सामग्री सूची पठाउनुहोस्")}
        </Link>
      </section>
      <HowItWorks />
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {t("MATERIALS FOR YOUR NEXT PROJECT", "तपाईंको कामका सामग्री")}
            </span>
            <h2>
              {t("Start with what you need.", "चाहिएको सामग्रीबाट सुरु गर्नुहोस्।")}
            </h2>
          </div>
          <Link className="text-link" href="/categories">
            <Layers3 size={17} />
            {t("Explore categories", "वर्गहरू हेर्नुहोस्")}
          </Link>
        </div>
        <div className="category-grid">
          {categories
            .filter((c) => homeCategorySlugs.includes(c.slug))
            .map((c) => (
              <CategoryCard
                key={c.slug}
                category={c}
                count={products.filter((p) => p.category === c.slug).length}
              />
            ))}
        </div>
        <p className="fine-print">
          {t(
            "Confirm the exact product, brand, specification and availability with the shop.",
            "सही सामग्री, ब्रान्ड, विवरण र उपलब्धता पसलसँग पुष्टि गर्नुहोस्।",
          )}
        </p>
      </section>
      <section className="construction-stages section">
        <div className="container">
          <span className="eyebrow">
            {t("ONE PROJECT. DIFFERENT STAGES.", "एउटै काम। फरक चरण।")}
          </span>
          <h2>
            {t("Where are you in your build?", "तपाईंको निर्माण कुन चरणमा छ?")}
          </h2>
          <p>
            {t(
              "A starting point for a conversation. Your builder or engineer should confirm specifications and quantities.",
              "कुराकानीको सुरुवातका लागि। सही विवरण र परिमाण मिस्त्री वा इन्जिनियरसँग पुष्टि गर्नुहोस्।",
            )}
          </p>
          <div className="stage-grid">
            {stages.map(([en, ne, query, description, descriptionNe]) => (
              <Link key={en} href={`/products?q=${query}`}>
                <h3>{t(en, ne)}</h3>
                <p>{t(description, descriptionNe)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      {!!products.length && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                {t("EXPLORE & ASK", "हेर्नुहोस् र सोध्नुहोस्")}
              </span>
              <h2>
                {t("Materials to discuss with us.", "हामीसँग छलफल गर्ने सामग्री।")}
              </h2>
            </div>
            <Link className="text-link" href="/products">
              {t("Browse materials", "सामग्री हेर्नुहोस्")}
            </Link>
          </div>
          <div className="product-grid">
            {products.slice(0, 6).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
      <section className="container contractor-callout">
        <div>
          <HardHat size={34} />
          <span className="eyebrow">
            {t("FOR THE PEOPLE WHO BUILD", "निर्माण गर्ने हातहरूका लागि")}
          </span>
          <h2>
            {t(
              "Your next project starts with a conversation.",
              "अर्को काम कुराकानीबाट सुरु हुन्छ।",
            )}
          </h2>
          <p>
            {t(
              "Contractors, builders, masons and plumbers: bring your project list. Discuss bulk requirements, product sourcing and repeat material needs with Rabi.",
              "ठेकेदार, निर्माणकर्ता, डकर्मी र प्लम्बर: कामको सूची ल्याउनुहोस्। ठूलो परिमाण, सामग्री खोज्ने र दोहोरिने आवश्यकताबारे रविसँग छलफल गर्नुहोस्।",
            )}
          </p>
          <Link className="btn btn-gold" href="/contractors">
            {t("Discuss a project quotation", "कामको मूल्य प्रस्तावबारे कुरा गर्नुहोस्")}
          </Link>
        </div>
        <aside>
          <h3>
            {t(
              "Clear information before you decide.",
              "निर्णय गर्नुअघि स्पष्ट जानकारी।",
            )}
          </h3>
          <p>
            {t(
              "Ask about brands, sizes, availability, payment and delivery. We confirm arrangements for each request.",
              "ब्रान्ड, साइज, उपलब्धता, भुक्तानी र डेलिभरीबारे सोध्नुहोस्। प्रत्येक अनुरोधको व्यवस्था छुट्टै पुष्टि गरिन्छ।",
            )}
          </p>
          <a href={`tel:${settings.phone}`}>
            <Phone size={20} />
            {settings.phone}
          </a>
        </aside>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {t("PLAN WITH CLEAR ASSUMPTIONS", "स्पष्ट आधारमा योजना")}
            </span>
            <h2>
              {t(
                "Useful tools for your material list.",
                "सामग्री सूचीका उपयोगी हिसाब।",
              )}
            </h2>
          </div>
          <Link className="text-link" href="/tools">
            <Calculator size={18} />
            {t("Open calculators", "हिसाब गर्ने उपकरण खोल्नुहोस्")}
          </Link>
        </div>
        <p>
          {t(
            "Estimate steel weight, water tank capacity or costs using your own rates. Planning estimates help you ask better questions; they do not replace engineering advice.",
            "रडको तौल, ट्याङ्कीको क्षमता वा आफ्नै दरमा लागत अनुमान गर्नुहोस्। यसले प्रश्न सोध्न सहयोग गर्छ; इन्जिनियरको सल्लाहको विकल्प होइन।",
          )}
        </p>
      </section>
      {news}
      <section className="visit-section container">
        <LocationMap />
        <div className="visit-copy">
          <span className="eyebrow">
            {t("YOUR LOCAL MATERIALS SHOP", "तपाईंको स्थानीय सामग्री पसल")}
          </span>
          <h2>
            {t("Come by. Bring your list.", "आउनुहोस्। आफ्नो सूची ल्याउनुहोस्।")}
          </h2>
          <p>
            {t(
              "Bangalamukhi Enterprises is a family-owned construction-material and hardware business in Thaiba, Godawari, Lalitpur. Speak with Rabi Mahat about your requirements.",
              "बंगलामुखी इन्टरप्राइजेज थाइबा, गोदावरी, ललितपुरको पारिवारिक निर्माण सामग्री र हार्डवेयर व्यवसाय हो। आवश्यकताबारे रवि महतसँग कुरा गर्नुहोस्।",
            )}
          </p>
          <p>
            <MapPin size={18} /> {settings.address}
          </p>
          {settings.hours && <p>{settings.hours}</p>}
          <div className="list-actions">
            <a className="btn" href={`tel:${settings.phone}`}>
              <Phone size={17} />
              {t("Call the shop", "पसलमा फोन गर्नुहोस्")}
            </a>
            <Link className="btn btn-outline" href="/contact">
              {tr("Contact & location")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
