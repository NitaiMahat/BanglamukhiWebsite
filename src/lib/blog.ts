import { SAMPLE_DATE } from "./config";
import { industryNews, shopUpdates } from "./news";

import type { BlogPost } from "./blog-types";
export { articleKinds, articleKindLabel } from "./blog-types";
export type { BlogPost, BlogText, BlogSection } from "./blog-types";

// Editorial content is separate from inventory and can later come from a CMS.
const buyingGuides: BlogPost[] = [
  {
    kind: "guide",
    slug: "how-to-ask-for-a-construction-material-quotation",
    title: {
      en: "Your first material quotation: where to start",
      ne: "पहिलो पटक सामग्रीको मूल्य सोध्दै हुनुहुन्छ? यहाँबाट सुरु गर्नुहोस्",
    },
    excerpt: {
      en: "A simple checklist for turning your builder’s material list into a clear price request.",
      ne: "मिस्त्रीको सामग्री सूची लिएर स्पष्ट रूपमा मूल्य सोध्न सजिलो तरिका।",
    },
    topic: { en: "Buying basics", ne: "खरिदका आधारभूत कुरा" },
    image: "/images/hardware.jpg",
    imageAlt: "Construction tools and hardware",
    published: SAMPLE_DATE,
    readMinutes: 3,
    takeaway: {
      en: "You do not need to know every product name. Start with your material list and ask for help with anything unclear.",
      ne: "हरेक सामग्रीको नाम थाहा हुनुपर्दैन। आफ्नो सूचीबाट सुरु गर्नुहोस् र नबुझेको कुरा सोध्नुहोस्।",
    },
    sections: [
      {
        id: "bring-your-list",
        title: {
          en: "1. Bring the information you already have",
          ne: "१. आफूसँग भएको जानकारी ल्याउनुहोस्",
        },
        body: {
          en: "A quotation is a written list of materials, quantities and prices. You can ask for one before deciding to buy. Bring your builder’s or engineer’s list instead of guessing sizes yourself.",
          ne: "मूल्य प्रस्ताव भनेको सामग्री, परिमाण र मूल्य लेखिएको विवरण हो। किन्न निर्णय गर्नुअघि मूल्य सोध्न सकिन्छ। साइज आफैँ अनुमान गर्नुको सट्टा मिस्त्री वा इन्जिनियरको सूची ल्याउनुहोस्।",
        },
        checklist: [
          {
            en: "Material name, preferred brand and size, if known.",
            ne: "थाहा भए सामग्रीको नाम, रोजेको ब्रान्ड र साइज।",
          },
          {
            en: "Required quantity and unit: bags, kilograms, pieces or metres.",
            ne: "आवश्यक परिमाण र एकाइ: बोरा, किलो, पिस वा मिटर।",
          },
          {
            en: "Your site area, preferred delivery date, and any access difficulty.",
            ne: "निर्माणस्थलको ठाउँ, चाहिएको मिति र पुग्न गाह्रो भए त्यसको विवरण।",
          },
        ],
      },
      {
        id: "make-your-list",
        title: {
          en: "2. Make your list on the website",
          ne: "२. वेबसाइटमा सूची बनाउनुहोस्",
        },
        body: {
          en: "Choose your materials, enter quantities and select Add to my list. Open My list and choose Ask for a price. You do not need an account or your own price suggestion. If you are unsure about a size or quantity, tick the help checkbox instead of treating your estimate as a final specification.",
          ne: "सामग्री छानेर परिमाण लेख्नुहोस् र मेरो सूचीमा थप्नुहोस्। मेरो सूची खोलेर मूल्य सोध्नुहोस् रोज्नुहोस्। खाता खोल्न वा आफैँ मूल्य प्रस्ताव गर्नुपर्दैन। साइज वा परिमाण पक्का नभए सहयोग चाहिन्छ भन्ने विकल्प छान्नुहोस्। आफ्नो अनुमानलाई अन्तिम विवरण नमान्नुहोस्।",
        },
      },
      {
        id: "confirm-before-buying",
        title: {
          en: "3. Confirm the details before buying",
          ne: "३. किन्नुअघि विवरण पक्का गर्नुहोस्",
        },
        body: {
          en: "Ask whether the price includes VAT, delivery and unloading, how long it is valid, and whether the materials are available. Asking for a quotation does not place an order. In this website preview, requests stay on your device and are not sent to the shop; visit Rabi for a real inquiry until contact and request delivery are connected.",
          ne: "मूल्यमा भ्याट, ढुवानी र सामान झार्ने खर्च समावेश छ कि छैन, मूल्य कति समय मान्य हुन्छ र सामान उपलब्ध छ कि छैन सोध्नुहोस्। मूल्य सोध्दैमा अर्डर हुँदैन। यो नमुना वेबसाइटमा अनुरोध यही उपकरणमा रहन्छ, पसलमा पठाइँदैन। वास्तविक जानकारीका लागि सम्पर्क र अनुरोध सेवा जोडिनुअघि रविलाई पसलमा भेट्नुहोस्।",
        },
      },
    ],
    materialsHref: "/products",
  },
  {
    kind: "guide",
    slug: "compare-cement-and-steel-quotations",
    title: {
      en: "Comparing cement and steel prices fairly",
      ne: "सिमेन्ट र रडको मूल्य कसरी तुलना गर्ने?",
    },
    excerpt: {
      en: "Check the brand, size, unit and included charges before choosing a quotation.",
      ne: "मूल्य रोज्नुअघि ब्रान्ड, साइज, एकाइ र समावेश खर्च जाँच गर्नुहोस्।",
    },
    topic: { en: "Cement & steel", ne: "सिमेन्ट र रड" },
    image: "/images/steel-photo.jpg",
    imageAlt: "Steel reinforcement rods stacked together",
    published: SAMPLE_DATE,
    readMinutes: 3,
    takeaway: {
      en: "Compare the same material and the same unit. A lower headline price may cover a different size, quantity or service.",
      ne: "एउटै सामग्री र एउटै एकाइको मूल्य तुलना गर्नुहोस्। कम देखिएको मूल्य फरक साइज, परिमाण वा सेवाको हुन सक्छ।",
    },
    sections: [
      {
        id: "match-specifications",
        title: {
          en: "1. Match the material on both lists",
          ne: "१. दुवै सूचीको सामग्री मिलाउनुहोस्",
        },
        body: {
          en: "Use the material specification from your builder or engineer. For cement, write down the requested brand, type and bag weight. For steel, include the requested brand, grade, diameter and rod length. Ask before agreeing to an alternative; do not choose a structural material only by price.",
          ne: "मिस्त्री वा इन्जिनियरले दिएको सामग्री विवरण प्रयोग गर्नुहोस्। सिमेन्टका लागि ब्रान्ड, प्रकार र बोराको तौल लेख्नुहोस्। रडका लागि ब्रान्ड, ग्रेड, व्यास र लम्बाइ लेख्नुहोस्। विकल्प स्वीकार गर्नुअघि सोध्नुहोस्; संरचनामा प्रयोग हुने सामग्री मूल्य मात्र हेरेर नछान्नुहोस्।",
        },
      },
      {
        id: "check-units",
        title: {
          en: "2. Read the unit beside the price",
          ne: "२. मूल्यसँगै लेखिएको एकाइ हेर्नुहोस्",
        },
        body: {
          en: "A bag price and a kilogram price cannot be compared directly. Ask the supplier to show the quantity, selling unit, unit price and line total together. If steel is discussed in rods but priced by weight, ask how the billed quantity will be measured and confirmed.",
          ne: "प्रति बोरा र प्रति किलो मूल्य सीधै तुलना गर्न मिल्दैन। आपूर्तिकर्तालाई परिमाण, बिक्री एकाइ, एकाइ मूल्य र जम्मा रकम सँगै देखाउन भन्नुहोस्। रडको संख्या बताए पनि मूल्य तौलअनुसार भए बिलको परिमाण कसरी मापन र पुष्टि हुन्छ सोध्नुहोस्।",
        },
        checklist: [
          {
            en: "Same brand, material specification and quantity.",
            ne: "उही ब्रान्ड, सामग्री विवरण र परिमाण।",
          },
          {
            en: "Same unit, with a clear total for each material.",
            ne: "उही एकाइ र हरेक सामग्रीको स्पष्ट जम्मा रकम।",
          },
          {
            en: "A date and validity period for each quotation.",
            ne: "हरेक मूल्य प्रस्तावको मिति र मान्य रहने अवधि।",
          },
        ],
      },
      {
        id: "compare-delivered-total",
        title: {
          en: "3. Compare what you will actually pay",
          ne: "३. वास्तवमा तिर्नुपर्ने रकम तुलना गर्नुहोस्",
        },
        body: {
          en: "Ask about VAT, transport, unloading and any other charge before comparing totals. Confirm stock and the proposed delivery date. The website’s sample prices are for exploring the demo, so ask Rabi for a current quotation for your actual requirement.",
          ne: "जम्मा रकम तुलना गर्नुअघि भ्याट, ढुवानी, सामान झार्ने र अन्य खर्चबारे सोध्नुहोस्। मौज्दात र प्रस्तावित डेलिभरी मिति पक्का गर्नुहोस्। वेबसाइटका नमुना मूल्य डेमो हेर्नका लागि मात्र हुन्। आफ्नो वास्तविक आवश्यकताका लागि रविसँग हालको मूल्य सोध्नुहोस्।",
        },
      },
    ],
    materialsHref: "/categories/steel",
  },
  {
    kind: "guide",
    slug: "pipes-and-fittings-buying-checklist",
    title: {
      en: "Buying pipes? Bring the fitting details too",
      ne: "पाइप किन्दै हुनुहुन्छ? फिटिङको विवरण पनि ल्याउनुहोस्",
    },
    excerpt: {
      en: "Make a clearer plumbing list without having to guess unfamiliar pipe names or connections.",
      ne: "नचिनेका पाइप र जडानको अनुमान नगरी स्पष्ट प्लम्बिङ सूची बनाउनुहोस्।",
    },
    topic: { en: "Plumbing", ne: "प्लम्बिङ" },
    image: "/images/pipes-photo.jpg",
    imageAlt: "Pipes prepared for construction and plumbing work",
    published: SAMPLE_DATE,
    readMinutes: 3,
    takeaway: {
      en: "Ask your plumber for a written list. A pipe size alone may not describe every connection you need.",
      ne: "प्लम्बरबाट लिखित सूची माग्नुहोस्। पाइपको साइज मात्रले चाहिने सबै जडानको विवरण नसमेट्न सक्छ।",
    },
    sections: [
      {
        id: "start-with-plumber",
        title: {
          en: "1. Explain the job, then confirm the specification",
          ne: "१. काम बताउनुहोस् र विवरण पक्का गर्नुहोस्",
        },
        body: {
          en: "Tell the supplier what your plumber has specified and where the materials will be used. PVC, CPVC, HDPE and PPR are different product families. Do not assume that parts with similar names or appearances can be substituted. Ask your plumber or the manufacturer to confirm the required system and rating.",
          ne: "प्लम्बरले तोकेको सामग्री र त्यसको प्रयोग हुने ठाउँ बताउनुहोस्। PVC, CPVC, HDPE र PPR फरक सामग्री समूह हुन्। नाम वा रूप मिल्दैमा एउटाको ठाउँमा अर्को प्रयोग गर्न मिल्छ भनेर नमान्नुहोस्। चाहिएको प्रणाली र रेटिङ प्लम्बर वा निर्मातासँग पक्का गर्नुहोस्।",
        },
      },
      {
        id: "list-connections",
        title: {
          en: "2. Write down the pipes and the connections",
          ne: "२. पाइप र जडान छुट्टाछुट्टै लेख्नुहोस्",
        },
        body: {
          en: "Ask for an item-by-item list instead of asking for ‘all the fittings’. If you are replacing a part, a clear photo of its markings or the old part can help start the conversation, but the final specification still needs confirmation.",
          ne: "सबै फिटिङ दिनुहोस् भन्नुको सट्टा हरेक सामानको छुट्टै सूची माग्नुहोस्। पुरानो सामान फेर्दै हुनुहुन्छ भने त्यसमा लेखिएको विवरणको स्पष्ट फोटो वा पुरानो सामानले कुरा बुझाउन मद्दत गर्छ। अन्तिम विवरण भने पक्का गर्नुपर्छ।",
        },
        checklist: [
          {
            en: "Pipe material, diameter, rating and required length.",
            ne: "पाइपको सामग्री, व्यास, रेटिङ र चाहिएको लम्बाइ।",
          },
          {
            en: "Elbows, tees, valves, couplers and adapters with sizes and quantities.",
            ne: "एल्बो, टी, भल्भ, कप्लर र एडाप्टरको साइज र संख्या।",
          },
          {
            en: "Any joining materials or tools specified by the plumber.",
            ne: "प्लम्बरले तोकेको जोड्ने सामग्री वा औजार।",
          },
        ],
      },
      {
        id: "ask-for-help",
        title: {
          en: "3. Ask for help instead of guessing",
          ne: "३. अनुमान नगरी सहयोग माग्नुहोस्",
        },
        body: {
          en: "Add the items you recognize to My list. In the price request, select I need help with sizes or quantities and add your question in the optional note. For a real inquiry during this preview, bring your list to Rabi in Thaiba. Confirm each product and connection before buying.",
          ne: "चिनेका सामग्री मेरो सूचीमा थप्नुहोस्। मूल्य अनुरोधमा साइज वा परिमाणबारे सहयोग चाहिन्छ रोज्नुहोस् र ऐच्छिक विवरणमा प्रश्न लेख्नुहोस्। यो नमुना वेबसाइट चलिरहेको समयमा वास्तविक जानकारीका लागि आफ्नो सूची लिएर थाइबामा रविलाई भेट्नुहोस्। किन्नुअघि हरेक सामग्री र जडान पक्का गर्नुहोस्।",
        },
      },
    ],
    materialsHref: "/categories/pipes",
  },
  {
    kind: "guide",
    slug: "prepare-for-construction-material-delivery",
    title: {
      en: "Before delivery day: a simple site checklist",
      ne: "सामान आउनुअघि: निर्माणस्थलको सजिलो जाँच सूची",
    },
    excerpt: {
      en: "Agree on access, unloading and who receives the materials before arranging a delivery.",
      ne: "डेलिभरी मिलाउनुअघि बाटो, सामान झार्ने व्यवस्था र बुझ्ने व्यक्ति पक्का गर्नुहोस्।",
    },
    topic: { en: "Delivery planning", ne: "डेलिभरी तयारी" },
    image: "/images/hero.jpg",
    imageAlt: "Workers and building materials at a construction site",
    published: SAMPLE_DATE,
    readMinutes: 3,
    takeaway: {
      en: "Confirm the delivery arrangements with the shop. A website price request does not automatically book a delivery.",
      ne: "पसलसँग डेलिभरीको व्यवस्था पक्का गर्नुहोस्। वेबसाइटमा मूल्य सोध्दैमा डेलिभरी बुक हुँदैन।",
    },
    sections: [
      {
        id: "describe-site",
        title: {
          en: "1. Describe the site clearly",
          ne: "१. निर्माणस्थलको स्पष्ट विवरण दिनुहोस्",
        },
        body: {
          en: "Share your site address, a useful landmark and a contact number for the person who will be there. Tell the shop about narrow roads, gates, slopes or other access concerns so the delivery team can discuss a suitable arrangement. Do not assume a vehicle can reach the unloading point.",
          ne: "निर्माणस्थलको ठेगाना, चिनिने ठाउँ र त्यहाँ हुने व्यक्तिको फोन नम्बर दिनुहोस्। साँघुरो बाटो, गेट, उकालो वा अन्य समस्या भए पसललाई बताउनुहोस् ताकि उचित व्यवस्था मिलाउन सकियोस्। गाडी सामान झार्ने ठाउँसम्म पुग्छ भनेर आफैँ नमान्नुहोस्।",
        },
      },
      {
        id: "agree-arrangements",
        title: {
          en: "2. Agree on the time and responsibilities",
          ne: "२. समय र जिम्मेवारी पक्का गर्नुहोस्",
        },
        body: {
          en: "Before confirming an order, ask the shop to explain the delivery charge, unloading arrangements and proposed timing. Have your builder arrange a suitable receiving and storage area according to the materials’ handling requirements. Keep the agreed quotation available.",
          ne: "अर्डर पक्का गर्नुअघि ढुवानी खर्च, सामान झार्ने व्यवस्था र प्रस्तावित समय बुझ्नुहोस्। सामग्रीको सम्हाल्ने आवश्यकताअनुसार मिस्त्रीसँग बुझ्ने र राख्ने ठाउँ मिलाउनुहोस्। सहमति भएको मूल्य विवरण साथमा राख्नुहोस्।",
        },
        checklist: [
          {
            en: "Who will receive and check the materials?",
            ne: "सामान कसले बुझ्ने र जाँच गर्ने?",
          },
          {
            en: "Who arranges unloading, and is its cost included?",
            ne: "सामान झार्ने व्यवस्था कसले गर्ने र खर्च समावेश छ?",
          },
          {
            en: "What should you do if the delivery time changes?",
            ne: "डेलिभरी समय फेरिए के गर्ने?",
          },
        ],
      },
      {
        id: "check-delivery",
        title: {
          en: "3. Check what arrives against your list",
          ne: "३. आएको सामान सूचीसँग मिलाउनुहोस्",
        },
        body: {
          en: "Check the material names, brands, sizes and quantities against the agreed documents. Point out visible damage or a mismatch promptly and ask the shop how it should be recorded and resolved. Keep your receipt and delivery documents for follow-up questions.",
          ne: "सामग्रीको नाम, ब्रान्ड, साइज र परिमाण सहमति भएको कागजसँग मिलाउनुहोस्। देखिने क्षति वा फरक सामान भए तुरुन्त बताउनुहोस् र कसरी लेखेर समाधान गर्ने पसलसँग सोध्नुहोस्। पछि सोध्नका लागि बिल र डेलिभरी कागज सुरक्षित राख्नुहोस्।",
        },
      },
    ],
    materialsHref: "/products",
  },
];

export const blogPosts: BlogPost[] = [
  ...industryNews,
  ...shopUpdates,
  ...buyingGuides,
];
export const homepageBlogPosts = [
  ...industryNews.slice(0, 2),
  ...buyingGuides.slice(0, 1),
];

export const findBlogPost = (slug: string) =>
  blogPosts.find((post) => post.slug === slug);
