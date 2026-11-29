"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { Phone, MessageCircle, MapPin } from "lucide-react";
import { useBusiness } from "./business-provider";
import { useStore } from "@/lib/store";
export function ContactActions({ compact = false }: { compact?: boolean }) {
  const { tr } = useTranslation();
  const business=useBusiness();
  const { language } = useStore();
  const ne = language === "ne";
  return (
    <div className={`contact-actions ${compact ? "compact" : ""}`}>
      {business.phone ? (
        <a className="btn" href={`tel:${business.phone}`}>
          <Phone size={17} />
          {tr(ne ? "रविलाई फोन गर्नुहोस्" : "Call Rabi")}
        </a>
      ) : (
        <Link className="btn" href="/contact">
          <MapPin size={17} />
          {tr(ne ? "पसल र सम्पर्क विवरण" : "Visit / contact the shop")}
        </Link>
      )}
      {business.whatsapp && (
        <a
          className="btn btn-outline"
          href={`https://wa.me/${business.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(tr("Namaste Rabi, I would like a price for construction materials."))}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={17} />
          {tr(ne ? "ह्वाट्सएपमा कुरा गर्नुहोस्" : "WhatsApp Rabi")}
        </a>
      )}
    </div>
  );
}
