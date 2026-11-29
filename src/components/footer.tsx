"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react";
import { brandContent } from "@/lib/config";
import { useBusiness } from "./business-provider";
import { Logo } from "./header";
import { ContactActions } from "./contact-actions";
export function Footer() {
  const business=useBusiness();
  const { tr, language } = useTranslation();
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>
            {tr(brandContent.en.slogan)}
            <br />
            {tr("Construction materials in Thaiba, Lalitpur.")}
          </p>
          <span className="footer-location">
            <MapPin size={17} />
            {tr(business.address)}
          </span>
        </div>
        <div>
          <h3>{tr("Build with us")}</h3>
          <Link href="/products">{tr("All materials")}</Link>
          <Link href="/categories">{tr("All categories")}</Link>
          <Link href="/prices">{tr("Material price list")}</Link>
          <Link href="/quotation">{tr("My material list")}</Link>
          <Link href="/tools">{tr("Construction calculators")}</Link>
        </div>
        <div>
          <h3>{tr("Bangalamukhi")}</h3>
          <Link href="/about">{tr("Our business")}</Link>
          <Link href="/blog">{tr("News & Guides")}</Link>
          <Link href="/contact">{tr("Visit & contact")}</Link>
          <Link href="/privacy">{tr("Privacy & material requests")}</Link>
          <Link href="/image-credits">{tr("Sample images & credits")}</Link>
        </div>
        <div>
          <h3>{tr("Talk to a real person")}</h3>
          <p>
            {tr("Rabi Mahat")}
            <br />
            {tr("Your local materials contact.")}
          </p>
          <ContactActions compact />
          <span className="contact-placeholder">
            <Phone size={13} />
            {tr(business.phone || "Phone: to be configured")}
          </span>
          {business.email && <span className="contact-placeholder">
            <Mail size={13} />
            {business.email}
          </span>}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>
          © {tr(new Date().getFullYear())} {tr(" Bangalamukhi Enterprises.")}
        </span>
        <span>{tr("Built for Nepal. Built for your next project.")}</span>
      </div>
      <div className="demo-strip">
        {language === "ne"
          ? "मूल्य र उपलब्धता पसलसँग पुष्टि गर्नुहोस् · अनलाइन भुक्तानी छैन"
          : "Confirm prices and availability with the shop · No online payments"}
      </div>
    </footer>
  );
}
export function ContactBand() {
  const { tr } = useTranslation();
  return (
    <section className="contact-band">
      <div className="container contact-band-inner">
        <div>
          <span className="eyebrow">
            {tr("YOUR PROJECT. OUR PERSONAL ATTENTION.")}
          </span>
          <h2>{tr("Let’s build something solid.")}</h2>
          <p>
            {tr("Tell Rabi what you need. We’ll help you put it together.")}
          </p>
        </div>
        <Link className="btn btn-gold" href="/contact">
          <MessageCircle size={19} />
          {tr("Talk to our team")}
        </Link>
      </div>
    </section>
  );
}
