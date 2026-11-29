"use client";
import { useTranslation } from "@/lib/use-translation";

import { useBusiness } from "./business-provider";
import { UserRound, Clock } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { ContactActions } from "@/components/contact-actions";
import { ContactForm } from "@/components/contact-form";
import { LocationMap } from "@/components/location-map";
export function ContactContent({ product }: { product?: string | string[] }) {
  const { tr } = useTranslation();
  const business=useBusiness();
  return (
    <>
      <PageHeading
        eyebrow={tr("LOCAL PEOPLE. PERSONAL SERVICE.")}
        title={tr("Let’s talk materials.")}
        description={tr(
          "A question, a material list, or the start of a new project. We’re here to help you get it right.",
        )}
      />
      <div className="container contact-layout">
        <div className="contact-info">
          <h2>{tr("Your local building partner.")}</h2>
          <p>
            {tr(
              "Visit our physical business in Thaiba to discuss your construction materials, compare options and arrange a quotation.",
            )}
          </p>
          <LocationMap />
          <div className="contact-detail">
            <UserRound size={25} />
            <div>
              <h3>{tr("Rabi Mahat")}</h3>
              <p>
                {tr("Your construction material contact.")}
                <br />
                <a href={`tel:${business.phone}`}>{business.phone}</a>
              </p>
            </div>
          </div>
          <div className="contact-detail">
            <Clock size={25} />
            <div>
              <h3>{tr("Planning a visit?")}</h3>
              <p>
                {business.hours || tr("Call the shop before visiting.")}
                <br />
                {tr("Confirm availability before travelling.")}
              </p>
            </div>
          </div>
          <ContactActions />
          <p className="fine-print">
            {tr(
              "Call to discuss availability, your material list and a suitable time to visit.",
            )}
          </p>
        </div>
        <ContactForm
          product={typeof product === "string" ? product : undefined}
        />
      </div>
    </>
  );
}
