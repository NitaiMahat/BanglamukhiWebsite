"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { PageHeading } from "@/components/page-heading";
import { Photo } from "@/components/ui";
import { ContactBand } from "@/components/footer";
import { BrandMission } from "@/components/customer-guidance";
export function AboutContent() {
  const { tr } = useTranslation();
  return (
    <>
      <PageHeading
        eyebrow={tr("BUILT ON LOCAL RELATIONSHIPS")}
        title={tr("A stronger foundation. Together.")}
        description={tr(
          "An established physical business, bringing a simpler way to buy construction materials to our community.",
        )}
      />
      <section className="section container">
        <div className="about-grid">
          <Photo
            src="/images/hero.jpg"
            alt={tr("Workers at a construction site")}
            priority
          />
          <div className="prose">
            <span className="eyebrow">{tr("BANGALAMUKHI ENTERPRISES")}</span>
            <h2>
              {tr("Materials for your project.")}
              <br />
              {tr("People you can talk to.")}
            </h2>
            <p>
              {tr(
                "Based in Thaiba, Godawari, Lalitpur, we supply construction materials directly to homeowners, contractors, builders and businesses. From TMT steel and cement to pipes, tanks, roofing and fittings, we help you bring your material list together.",
              )}
            </p>
            <p>
              {tr(
                "Speak with Rabi Mahat about brands, specifications and sourcing for your project. Supplier relationships and availability are confirmed by the shop.",
              )}
            </p>
            <p>
              {tr(
                "This website brings our traditional business online: browse materials, plan quantities, and discuss a price that fits your project.",
              )}
            </p>
            <Link href="/contact" className="btn" style={{ marginTop: 25 }}>
              {tr("Meet your local supplier")}
            </Link>
          </div>
        </div>
        <BrandMission />
        <div className="about-values">
          <div>
            <h3>{tr("Practical advice")}</h3>
            <p>
              {tr(
                "A direct conversation about brands, quantities, specifications and delivery requirements.",
              )}
            </p>
          </div>
          <div>
            <h3>{tr("Transparent conversations")}</h3>
            <p>
              {tr(
                "Listed rates are a starting point. Our team reviews bulk requests and negotiable offers personally.",
              )}
            </p>
          </div>
          <div>
            <h3>{tr("Convenient procurement")}</h3>
            <p>
              {tr(
                "One organized quotation for the materials you need, without creating an account.",
              )}
            </p>
          </div>
        </div>
      </section>
      <ContactBand />
    </>
  );
}
