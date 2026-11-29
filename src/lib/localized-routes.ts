export const localizedRoots = [
  "products",
  "categories",
  "quotation",
  "contractors",
  "contact",
  "about",
  "prices",
  "tools",
  "blog",
  "privacy",
  "image-credits",
];
export function localizedHref(href: string, ne: boolean) {
  if (
    !href.startsWith("/") ||
    href.startsWith("//") ||
    href.startsWith("/ne/") ||
    href === "/ne"
  )
    return href;
  const root = href.split(/[/?#]/)[1];
  if (
    !ne ||
    !(href === "/" || href.startsWith("/?") || localizedRoots.includes(root))
  )
    return href;
  return href === "/" ? "/ne" : `/ne${href}`;
}
export function languageAlternates(path: string) {
  return {
    canonical: path,
    languages: {
      en: path,
      ne: path === "/" ? "/ne" : `/ne${path}`,
      "x-default": path,
    },
  };
}
