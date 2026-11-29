export type BlogText = { en: string; ne: string };
export type BlogSection = {
  id: string;
  title: BlogText;
  body: BlogText;
  checklist?: BlogText[];
};
export type BlogPost = {
  kind: "news" | "guide" | "shop";
  slug: string;
  title: BlogText;
  excerpt: BlogText;
  topic: BlogText;
  image: string;
  imageAlt: string;
  published: string;
  readMinutes: number;
  takeaway: BlogText;
  sections: BlogSection[];
  materialsHref: string;
  source?: {
    publisher: string;
    url: string;
    published: string;
    checked: string;
  };
};

export const articleKinds = [
  { value: "news", label: { en: "Industry News", ne: "उद्योग समाचार" } },
  { value: "guide", label: { en: "Buying Guides", ne: "खरिद मार्गदर्शन" } },
  { value: "shop", label: { en: "Shop Updates", ne: "पसलका जानकारी" } },
] as const;
export const articleKindLabel = (kind: BlogPost["kind"]) =>
  articleKinds.find((item) => item.value === kind)!.label;

export type BlogSummary = Pick<
  BlogPost,
  | "slug"
  | "title"
  | "excerpt"
  | "topic"
  | "image"
  | "imageAlt"
  | "published"
  | "readMinutes"
  | "kind"
  | "source"
>;
