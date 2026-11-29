"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { Phone, ShoppingBag, MapPin, MessageCircle } from "lucide-react";
import { mapLinks, brandContent } from "@/lib/config";
import { useBusiness, useCatalogProducts } from "./business-provider";
import { useStore } from "@/lib/store";
export function PreviewNotice() {
  const { language } = useTranslation();
  const examples = useCatalogProducts().some((p) => !p.publicationStatus);
  if (!examples) return null;
  return (
    <div className="preview-notice">
      <div className="container">
        {language === "ne"
          ? "सामग्री सूची पूर्वावलोकन: विवरण र उपलब्धता पुष्टि गर्नुपर्छ। हालको मूल्यका लागि पसलमा फोन गर्नुहोस्।"
          : "Catalog preview: product details and availability need confirmation. Call the shop for current prices."}
      </div>
    </div>
  );
}
export function HowItWorks() {
  const { tr, language } = useTranslation();
  const ne = language === "ne";
  const steps = ne
    ? [
        [
          "सामग्री छान्नुहोस्",
          "आफूलाई चाहिएको रड, सिमेन्ट, पाइप वा अन्य सामग्री हेर्नुहोस्।",
        ],
        [
          "सूचीमा थप्नुहोस्",
          "सामग्रीको परिमाण लेख्नुहोस्। थाहा नभए हामीसँग सहयोग माग्नुहोस्।",
        ],
        [
          "मूल्य सोध्नुहोस्",
          "तपाईंको सूचीअनुसार मूल्य, मौज्दात र डेलिभरीबारे रविसँग कुरा गर्नुहोस्।",
        ],
      ]
    : [
        [
          "Choose your materials",
          "Find steel, cement, pipes or other materials for your build.",
        ],
        [
          "Add them to your list",
          "Enter the quantity you need. If you are unsure, ask us for help.",
        ],
        [
          "Ask Rabi for a price",
          "Discuss the price, available stock and delivery before deciding.",
        ],
      ];
  return (
    <section
      className="how-it-works container"
      aria-labelledby="how-it-works-title"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {tr(ne ? "पहिलो पटक आउनुभएको हो?" : "FIRST TIME HERE?")}
          </span>
          <h2 id="how-it-works-title">
            {tr(ne ? "तीन सजिला चरण।" : "Three simple steps.")}
          </h2>
        </div>
        <p>
          {tr(
            ne
              ? "खाता खोल्नुपर्दैन। यहाँ पैसा तिर्नुपर्दैन।"
              : "No account to create. No payment on this website.",
          )}
        </p>
      </div>
      <ol className="buying-steps">
        {steps.map(([title, text], i) => (
          <li key={title}>
            <span className="step-number" aria-hidden="true">
              {tr(i + 1)}
            </span>
            <div>
              <h3>{tr(title)}</h3>
              <p>{tr(text)}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="guided-help">
        <span>
          {tr(
            ne
              ? "कुन सामग्री चाहिन्छ भन्ने थाहा छैन?"
              : "Not sure which material you need?",
          )}
        </span>
        <Link className="text-link" href="/contact">
          {tr(ne ? "रवि महतसँग सहयोग माग्नुहोस्" : "Ask Rabi Mahat for help")}
        </Link>
      </div>
    </section>
  );
}
export function BrandMission() {
  const { tr, language } = useTranslation();
  const ne = language === "ne",
    copy = brandContent[language];
  return (
    <div className="brand-mission">
      <div>
        <span className="eyebrow">
          {tr(ne ? "हाम्रो भनाइ" : "WHAT WE STAND FOR")}
        </span>
        <h2>{tr(copy.slogan)}</h2>
      </div>
      <div className="mission-grid">
        {[
          [ne ? "हाम्रो उद्देश्य" : "Our mission", copy.mission],
          [ne ? "हाम्रो लक्ष्य" : "Our vision", copy.vision],
          [ne ? "तपाईंसँगको वाचा" : "Our promise to you", copy.promise],
        ].map(([title, text]) => (
          <article key={title}>
            <h3>{tr(title)}</h3>
            <p>{tr(text)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
export function CustomerQuestions() {
  const { tr, language } = useTranslation();
  const ne = language === "ne";
  const questions = ne
    ? [
        [
          "के यहाँ पैसा तिर्नुपर्छ?",
          "पर्दैन। यो वेबसाइटमा सामग्रीको सूची बनाउन र मूल्य सोध्न सकिन्छ। यो नमुना वेबसाइटबाट पसलमा अनुरोध पठाइँदैन।",
        ],
        [
          "मूल्य प्रस्ताव भनेको के हो?",
          "यो सामग्री, परिमाण र मूल्य लेखिएको विवरण हो। मूल्य सोध्दैमा सामान किन्नुपर्ने हुँदैन।",
        ],
        [
          "साइज वा परिमाण थाहा छैन भने?",
          "तपाईं के बनाउन लाग्नुभएको हो भनेर रविलाई भन्नुहोस्। आफ्नो मिस्त्री वा इन्जिनियरको सूची लिएर पनि आउन सक्नुहुन्छ।",
        ],
        [
          "डेलिभरी र अन्तिम मूल्य कसरी थाहा हुन्छ?",
          "अन्तिम मूल्य, उपलब्ध सामग्री, डेलिभरी शुल्क र समय पसलसँग पुष्टि गर्नुहोस्।",
        ],
        [
          "मूल्यमा कुरा गर्न मिल्छ?",
          "मिल्छ। पहिले सूची बनाउनुहोस्। चाहनुहुन्छ भने आफ्नो मूल्य प्रस्ताव गर्न सक्नुहुन्छ। यो अनिवार्य छैन।",
        ],
      ]
    : [
        [
          "Do I pay on this website?",
          "No. Use the website to prepare a material list and ask about prices. This preview saves sample requests on your device; it does not send them to the shop.",
        ],
        [
          "What is a quotation?",
          "It is a written list of materials, quantities and prices. Asking for one does not mean you have placed an order or agreed to buy.",
        ],
        [
          "What if I do not know the size or quantity?",
          "Tell Rabi what you are building. You can also bring a material list from your builder or engineer. We can discuss what information is needed.",
        ],
        [
          "How do I confirm delivery and the final price?",
          "Confirm the final price, available stock, delivery charge and delivery time directly with the shop. They are not included automatically in the sample estimate.",
        ],
        [
          "Can I ask for a different price?",
          "Yes. First prepare your material list. You can then suggest your own price if you want to. This is optional.",
        ],
      ];
  return (
    <section className="section container customer-questions">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {tr(ne ? "सजिलो भाषामा जानकारी" : "A FEW HELPFUL ANSWERS")}
          </span>
          <h2>
            {tr(ne ? "सुरु गर्नुअघि जान्नुपर्ने कुरा।" : "Before you get started.")}
          </h2>
        </div>
      </div>
      {questions.map(([q, a]) => (
        <details key={q}>
          <summary>{tr(q)}</summary>
          <p>{tr(a)}</p>
        </details>
      ))}
      <Link href="/contact" className="btn btn-outline">
        <Phone size={17} />
        {tr(
          ne
            ? "अझै सहयोग चाहिन्छ? रविसँग कुरा गर्नुहोस्"
            : "Need more help? Talk to Rabi",
        )}
      </Link>
    </section>
  );
}
export function MobileHelp() {
  const { basket } = useStore();
  const { language } = useTranslation();
  const business = useBusiness();
  const ne = language === "ne";
  return (
    <nav
      className="mobile-assistance"
      aria-label={ne ? "सम्पर्क र सूची" : "Contact and material list"}
    >
      <a href={`tel:${business.phone}`}>
        <Phone size={20} />
        <span>{ne ? "फोन" : "Call"}</span>
      </a>
      {business.whatsapp && (
        <a href={`https://wa.me/${business.whatsapp.replace(/\D/g, "")}`}>
          <MessageCircle size={20} />
          <span>{ne ? "सन्देश" : "Message"}</span>
        </a>
      )}
      <a href={mapLinks.directions} target="_blank" rel="noreferrer">
        <MapPin size={20} />
        <span>{ne ? "बाटो" : "Directions"}</span>
      </a>
      <Link href="/quotation">
        <ShoppingBag size={20} />
        <span>
          {ne ? "सूची / मूल्य" : "List / quote"} ({basket.length})
        </span>
      </Link>
    </nav>
  );
}
