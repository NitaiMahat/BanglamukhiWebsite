"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import Form from "next/form";
import { usePathname, useRouter } from "next/navigation";
import { localizedHref } from "@/lib/localized-routes";
import { useEffect, useRef, useState } from "react";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  MapPin,
  Phone,
  ChevronDown,
} from "lucide-react";
import { useStore, setLanguage } from "@/lib/store";
import { useBusiness } from "./business-provider";
import { PreviewNotice, MobileHelp } from "./customer-guidance";
const links = [
  ["Home", "/"],
  ["Materials", "/products"],
  ["Current prices", "/prices"],
  ["Calculators", "/tools"],
  ["News & Guides", "/blog"],
  ["About Us", "/about"],
  ["Contractors", "/contractors"],
  ["Contact", "/contact"],
];
export function Logo() {
  const { tr } = useTranslation();
  return (
    <Link
      href="/"
      className="logo"
      aria-label={tr("Bangalamukhi Enterprises home")}
    >
      <span className="logo-mark">
        <span className="brand-monogram" aria-hidden="true">
          {tr("BE")}
        </span>
      </span>
      <span>
        {tr("BANGALAMUKHI")}
        <small>{tr("ENTERPRISES")}</small>
      </span>
    </Link>
  );
}
export function Header() {
  const business = useBusiness();
  const { tr, language } = useTranslation();
  const { basket } = useStore();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const rawPath = usePathname();
  const path = rawPath.replace(/^\/ne(?=\/|$)/, "") || "/";
  const router = useRouter();
  const count = basket.length;
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 651px)");
    function dismissOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      )
        setOpen(false);
    }
    function dismissWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }
    function dismissOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissWithEscape);
    desktop.addEventListener("change", dismissOnDesktop);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissWithEscape);
      desktop.removeEventListener("change", dismissOnDesktop);
    };
  }, [open]);
  return (
    <>
      <PreviewNotice />
      <div className="topbar">
        <div className="container topbar-inner">
          <span>
            <MapPin size={13} />
            <span>{tr("Thaiba, Godawari, Lalitpur")}</span>
          </span>
          <span className="topbar-message">
            {tr("Your local building partner. Now online.")}
          </span>
          <button
            onClick={() => {
              setOpen(false);
              const next = language === "en" ? "ne" : "en";
              setLanguage(next);
              if (!/^\/(admin|q|requests|demo)(\/|$)/.test(path))
                router.push(
                  `${localizedHref(path, next === "ne")}${window.location.search}`,
                );
            }}
            className="language-btn"
            title="Change language / भाषा बदल्नुहोस्"
          >
            {tr(language === "en" ? "English / नेपाली" : "नेपाली / English")}
            {tr(" ")}
            <ChevronDown size={12} />
          </button>
        </div>
      </div>
      <header className="header" ref={headerRef}>
        <div className="container header-main">
          <Logo />
          <Form
            className="header-search"
            action={localizedHref("/products", rawPath.startsWith("/ne"))}
            prefetch={false}
            onSubmit={() => setOpen(false)}
          >
            <Search size={19} />
            <input
              name="q"
              aria-label={tr("Search materials")}
              placeholder={tr(
                language === "en"
                  ? "Search steel, cement, pipes and more…"
                  : "निर्माण सामग्री खोज्नुहोस्…",
              )}
            />
            <button type="submit">{tr("Search")}</button>
          </Form>
          <Link
            className="contact-mini"
            href={business.phone ? `tel:${business.phone}` : "/contact"}
          >
            <Phone size={21} />
            <span>
              {tr("Need help choosing?")}
              <small>{tr(business.phone || "Contact Rabi Mahat")}</small>
            </span>
          </Link>
          <Link href="/quotation" className="basket-link">
            <ShoppingBag size={22} />
            <span>{tr(language === "ne" ? "मेरो सूची" : "My list")}</span>
            <b aria-label={tr("{v0} items", { v0: count })}>{tr(count)}</b>
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="icon-btn mobile-toggle"
            aria-label={tr(open ? "Close navigation" : "Open navigation")}
            aria-expanded={open}
            aria-controls="site-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <div
          id="site-navigation"
          className={`nav-wrap ${open ? "is-open" : ""}`}
        >
          <nav aria-label={tr("Main navigation")} className="container nav">
            <div className="nav-links">
              {links.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={path === href ? "page" : undefined}
                  className={
                    path === href ||
                    (href === "/blog" && path.startsWith("/blog/"))
                      ? "active"
                      : ""
                  }
                  onClick={() => setOpen(false)}
                >
                  {tr(
                    language === "ne"
                      ? {
                          Home: "गृहपृष्ठ",
                          Materials: "सामग्री",
                          "Sample prices": "नमुना मूल्य",
                          "Current prices": "हालको मूल्य",
                          Contractors: "ठेकेदारका लागि",
                          Calculators: "हिसाब गर्ने उपकरण",
                          "News & Guides": "समाचार र मार्गदर्शन",
                          "About Us": "हाम्रो बारेमा",
                          Contact: "सम्पर्क",
                        }[label]
                      : label,
                  )}
                </Link>
              ))}
            </div>
            <Link
              href="/quotation"
              className="nav-quote"
              onClick={() => setOpen(false)}
            >
              {tr(language === "ne" ? "मूल्य सोध्नुहोस्" : "Ask for a price")}
            </Link>
          </nav>
          {open && (
            <Form
              className="mobile-search"
              action={localizedHref("/products", rawPath.startsWith("/ne"))}
              prefetch={false}
              onSubmit={() => setOpen(false)}
            >
              <input
                name="q"
                aria-label={tr("Search products")}
                placeholder={tr("Search materials…")}
              />
              <button className="btn" type="submit" aria-label={tr("Search")}>
                <Search size={18} />
              </button>
            </Form>
          )}
        </div>
      </header>
      <MobileHelp />
    </>
  );
}
