import type { BlogPost } from "./blog-types";
import { SAMPLE_DATE } from "./config";

// Curated, dated summaries. These are not an automatic feed or shop price data.
export const industryNews: BlogPost[] = [
  {
    kind: "news",
    slug: "nepal-cement-capacity-and-demand-november-2026",
    title: {
      en: "Nepal’s cement capacity remains ahead of demand",
      ne: "नेपालमा सिमेन्ट उत्पादन क्षमता मागभन्दा बढी",
    },
    excerpt: {
      en: "An 18 November report examines the gap between cement production capacity and domestic demand.",
      ne: "१८ नोभेम्बरको समाचारमा सिमेन्ट उत्पादन क्षमता र आन्तरिक मागको अन्तरबारे चर्चा गरिएको छ।",
    },
    topic: { en: "Cement market", ne: "सिमेन्ट बजार" },
    image: "/images/cement.jpg",
    imageAlt:
      "Representative cement material photograph, not a photograph of the reported event",
    published: SAMPLE_DATE,
    readMinutes: 2,
    source: {
      publisher: "Insurance Khabar",
      url: "https://english.insurancekhabar.com/significant-imbalance-between-production-capacity-and-demand-in-nepals-cement-industry-2/",
      published: "2026-11-18",
      checked: SAMPLE_DATE,
    },
    takeaway: {
      en: "This is a dated industry report. Confirm the current price and availability of your chosen cement directly with the shop.",
      ne: "यो मिति उल्लेख भएको उद्योगसम्बन्धी समाचार हो। रोजेको सिमेन्टको हालको मूल्य र उपलब्धता पसलसँग पक्का गर्नुहोस्।",
    },
    sections: [
      {
        id: "reported-development",
        title: { en: "What was reported", ne: "समाचारमा के छ?" },
        body: {
          en: "Insurance Khabar reported on 18 November 2026, citing CARE Ratings Nepal, that Nepal’s cement-making capacity exceeds domestic consumption. It also described pressure from weak construction demand, production costs and transport disruptions.",
          ne: "१८ नोभेम्बर २०२६ मा इन्स्योरेन्स खबरले केयर रेटिङ्स नेपालको प्रतिवेदन उद्धृत गर्दै नेपालको सिमेन्ट उत्पादन क्षमता आन्तरिक खपतभन्दा बढी रहेको जनाएको छ। समाचारमा कमजोर निर्माण माग, उत्पादन खर्च र यातायात अवरोधको दबाबबारे पनि चर्चा छ।",
        },
      },
      {
        id: "buyer-context",
        title: { en: "What this means for a buyer", ne: "खरिदकर्ताले के बुझ्ने?" },
        body: {
          en: "A national market report cannot tell you the price of a particular brand at a local shop. Our practical suggestion is to ask for a dated quotation for the exact cement, quantity and delivery area you need.",
          ne: "राष्ट्रिय बजारको समाचारले स्थानीय पसलमा कुनै खास ब्रान्डको मूल्य बताउँदैन। हाम्रो व्यावहारिक सुझाव: चाहिएको सिमेन्ट, परिमाण र डेलिभरी ठाउँ खुलाएर मिति भएको मूल्य विवरण माग्नुहोस्।",
        },
      },
    ],
    materialsHref: "/categories/cement",
  },
  {
    kind: "news",
    slug: "nepal-construction-cost-report-september-2026",
    title: {
      en: "Construction costs moved unevenly across materials",
      ne: "निर्माण सामग्रीको लागतमा फरकफरक परिवर्तन",
    },
    excerpt: {
      en: "A 7 September report describes different price movements across construction materials in the final quarter of 2025/26.",
      ne: "७ सेप्टेम्बरको समाचारले २०२५/२६ को अन्तिम त्रैमासिकमा सामग्रीअनुसार फरक मूल्य परिवर्तन देखाएको छ।",
    },
    topic: { en: "Construction costs", ne: "निर्माण लागत" },
    image: "/images/steel-photo.jpg",
    imageAlt:
      "Representative steel rods, not a photograph of the reported event",
    published: SAMPLE_DATE,
    readMinutes: 2,
    source: {
      publisher: "Himal Press",
      url: "https://en.himalpress.com/construction-cost-rises-significantly-in-fourth-quarter-of-2025-26/",
      published: "2026-09-07",
      checked: SAMPLE_DATE,
    },
    takeaway: {
      en: "Read the period as well as the headline. A historical construction cost report is not today’s material price list.",
      ne: "शीर्षकसँगै कुन अवधिको विवरण हो हेर्नुहोस्। विगतको निर्माण लागत समाचार आजको सामग्री मूल्यसूची होइन।",
    },
    sections: [
      {
        id: "reported-development",
        title: { en: "What was reported", ne: "समाचारमा के छ?" },
        body: {
          en: "On 7 September 2026, Himal Press reported on provisional National Statistics Office figures for the final quarter of 2025/26. It described a rise in overall construction costs, with bricks and electrical wiring contributing to the increase, while cement and steel showed different movements.",
          ne: "७ सेप्टेम्बर २०२६ मा हिमाल प्रेसले राष्ट्रिय तथ्याङ्क कार्यालयको २०२५/२६ को अन्तिम त्रैमासिकको प्रारम्भिक विवरणबारे समाचार प्रकाशित गरेको थियो। समग्र निर्माण लागत बढ्दा इँटा र विद्युत् तारको योगदान रहेको, तर सिमेन्ट र रडमा फरक परिवर्तन देखिएको जनाएको छ।",
        },
      },
      {
        id: "buyer-context",
        title: { en: "What this means for a buyer", ne: "खरिदकर्ताले के बुझ्ने?" },
        body: {
          en: "For your own purchase, compare each material separately. Our practical suggestion is to check the brand, size, selling unit and included charges on each quotation. Ask Rabi for a current quote for your list instead of applying a historical market change to every item.",
          ne: "आफ्नो खरिदका लागि हरेक सामग्री छुट्टाछुट्टै तुलना गर्नुहोस्। हाम्रो व्यावहारिक सुझाव: हरेक मूल्य विवरणमा ब्रान्ड, साइज, बिक्री एकाइ र समावेश खर्च हेर्नुहोस्। पुरानो बजार परिवर्तन सबै सामानमा लागू नगरी आफ्नो सूचीको हालको मूल्य रविसँग सोध्नुहोस्।",
        },
      },
    ],
    materialsHref: "/products",
  },
];

export const shopUpdates: BlogPost[] = [
  {
    kind: "shop",
    slug: "try-our-material-list-website-preview",
    title: {
      en: "Try our material-list website preview",
      ne: "हाम्रो सामग्री सूची बनाउने नमुना वेबसाइट हेर्नुहोस्",
    },
    excerpt: {
      en: "Explore sample materials and practise asking for a price before the live request service is connected.",
      ne: "वास्तविक अनुरोध सेवा जोडिनुअघि नमुना सामग्री हेर्नुहोस् र मूल्य सोध्ने तरिका सिक्नुहोस्।",
    },
    topic: { en: "Website preview", ne: "नमुना वेबसाइट" },
    image: "/images/hero.jpg",
    imageAlt: "Representative construction site photograph",
    published: SAMPLE_DATE,
    readMinutes: 2,
    takeaway: {
      en: "This is a website preview. Sample requests are saved only on your device and do not reach the shop.",
      ne: "यो नमुना वेबसाइट हो। नमुना अनुरोध यही उपकरणमा मात्र सुरक्षित हुन्छ र पसलमा पुग्दैन।",
    },
    sections: [
      {
        id: "try-the-preview",
        title: { en: "What you can try", ne: "के हेर्न सकिन्छ?" },
        body: {
          en: "Browse sample products, add quantities to My list and try the Ask for a price form. You can also explore the calculators, buying guides and optional price-offer demonstration. Prices and stock shown in the catalog are examples.",
          ne: "नमुना सामान हेर्नुहोस्, परिमाणसहित मेरो सूचीमा थप्नुहोस् र मूल्य सोध्ने फारम चलाएर हेर्नुहोस्। हिसाब गर्ने उपकरण, खरिद मार्गदर्शन र ऐच्छिक मूल्य प्रस्तावको डेमो पनि हेर्न सकिन्छ। सूचीमा देखिएका मूल्य र मौज्दात उदाहरण मात्र हुन्।",
        },
      },
      {
        id: "real-inquiries",
        title: {
          en: "For a real material inquiry",
          ne: "वास्तविक सामग्री जानकारीका लागि",
        },
        body: {
          en: "Visit Rabi Mahat at Bangalamukhi Enterprises, J8HW+89X, Thaiba, Godawari, Lalitpur, Nepal. The Contact page includes a map and directions. The business phone and live request service still need to be configured; this update does not announce a live ordering service.",
          ne: "वास्तविक जानकारीका लागि J8HW+89X, थाइबा, गोदावरी, ललितपुरस्थित बंगलामुखी इन्टरप्राइजेजमा रवि महतलाई भेट्नुहोस्। सम्पर्क पृष्ठमा नक्सा र बाटो हेर्ने सुविधा छ। व्यवसायको फोन र वास्तविक अनुरोध सेवा अझै जोड्न बाँकी छन्; यो जानकारी वास्तविक अनलाइन अर्डर सेवा सुरु भएको घोषणा होइन।",
        },
      },
    ],
    materialsHref: "/products",
  },
];
