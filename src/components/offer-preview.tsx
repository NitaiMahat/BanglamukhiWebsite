"use client";
import { useTranslation } from "@/lib/use-translation";

import { useState } from "react";

import { useStoreSelector } from "@/lib/store";

export function OfferPreview() {
  const { tr, money } = useTranslation();
  const [offer, setOffer] = useState(101);
  const ne = useStoreSelector((s) => s.language) === "ne";
  return (
    <div className="offer-example interactive-offer">
      <div className="example-header">
        <span>{tr(ne ? "मूल्य प्रस्ताव गरेर हेर्नुहोस्" : "TRY THE NUMBERS")}</span>
        <span className="sample-pill">{tr(ne ? "उदाहरण" : "EXAMPLE")}</span>
      </div>
      <h3>{tr(ne ? "१,००० किलो रडको उदाहरण" : "A 1,000 kg steel order")}</h3>
      <p>
        {tr(
          ne
            ? "प्रस्तावित मूल्य बदल्दा हिसाब हेर्नुहोस्।"
            : "Move the slider to see how your offer changes the total.",
        )}
      </p>
      <div className="offer-preview-price">
        <span>{tr(ne ? "सूचीको नमुना मूल्य" : "Sample listed price")}</span>
        <strong>
          {tr("Rs. 105 ")}
          <small>{tr("/ kg")}</small>
        </strong>
      </div>
      <label className="offer-slider-label" htmlFor="offer-preview">
        {tr(ne ? "तपाईंको प्रस्ताव (रु./किलो)" : "Try an offer (NPR/kg)")}
        <output htmlFor="offer-preview">{tr(money(offer))}</output>
      </label>
      <input
        id="offer-preview"
        aria-label={tr(ne ? "प्रस्तावित मूल्य प्रति किलो" : "Try an offer (NPR/kg)")}
        className="offer-slider"
        type="range"
        min="95"
        max="105"
        step="1"
        value={offer}
        onChange={(event) => setOffer(+event.target.value)}
      />
      <div className="offer-slider-scale" aria-hidden="true">
        <span>{tr("Rs. 95")}</span>
        <span>{tr("Rs. 105")}</span>
      </div>
      <div className="offer-preview-total">
        <div>
          <span>{tr(ne ? "प्रस्तावित जम्मा" : "Offered total")}</span>
          <strong>{tr(money(offer * 1000))}</strong>
        </div>
        <div>
          <span>{tr(ne ? "सम्भावित बचत" : "Potential savings")}</span>
          <strong>{tr(money((105 - offer) * 1000))}</strong>
        </div>
      </div>
      <p className="offer-preview-note">
        {tr(
          ne
            ? "यो उदाहरण मात्र हो। वास्तविक प्रस्ताव पसलले समीक्षा गर्छ; स्वतः स्वीकृत हुँदैन।"
            : "Illustration only. The shop reviews real offers; acceptance is never automatic.",
        )}
      </p>
    </div>
  );
}
