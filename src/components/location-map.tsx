"use client";
import { useTranslation } from "@/lib/use-translation";

import { Navigation, MapPin } from "lucide-react";
import { useState } from "react";
import { business, mapLinks } from "@/lib/config";
import { useStore } from "@/lib/store";

export function LocationMap() {
  const { tr } = useTranslation();
  const { language } = useStore();
  const ne = language === "ne";
  const [visible, setVisible] = useState(false);
  return (
    <figure className="location-map">
      <div className="map-viewport">
        {visible ? (
          <iframe
            src={business.mapsEmbedUrl}
            title={tr("{v0} location on Google Maps", { v0: business.name })}
            width="600"
            height="360"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="map-await">
            <MapPin size={30} />
            <span>{tr(business.address)}</span>
            <button className="text-link" onClick={() => setVisible(true)}>
              {tr(ne ? "नक्सा खोल्नुहोस्" : "Load interactive map")}
            </button>
          </div>
        )}
      </div>
      <figcaption>
        <strong>{tr(business.name)}</strong>
        <address>{tr(business.address)}</address>
        <p>
          {tr(ne ? "सम्पर्क व्यक्ति: " : "Contact person: ")}
          {tr(business.contact)}
        </p>
        <a
          className="btn"
          href={mapLinks.directions}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation size={18} aria-hidden="true" />
          {tr(ne ? "बाटो हेर्नुहोस्" : "Get Directions")}
        </a>
        <p className="map-fallback">
          {tr(ne ? "नक्सा खुलेन? " : "Map not loading? ")}
          <a href={mapLinks.listing} target="_blank" rel="noopener noreferrer">
            {tr(
              ne
                ? "गुगल म्याप्समा पसल हेर्नुहोस्"
                : "Open the business on Google Maps",
            )}
          </a>
        </p>
      </figcaption>
    </figure>
  );
}
