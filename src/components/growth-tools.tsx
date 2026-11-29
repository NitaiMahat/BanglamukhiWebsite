"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslation } from "@/lib/use-translation";
import { business } from "@/lib/config";
import { useBusiness } from "./business-provider";
import { staffRequest } from "./staff-dashboard";
type Analytics = {
  campaigns: {
    id: string;
    name: string;
    source: string;
    expenditure: number;
  }[];
  events: { event: string; source: string; campaign: string }[];
  costs:
    | {
        estimated_contribution: number;
        quotation: {
          state: string;
          inquiry: { campaign: string; source: string };
        };
      }[]
    | null;
};
export function GrowthTools({ owner = false }: { owner?: boolean }) {
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const settings = useBusiness();
  const [campaign, setCampaign] = useState(""),
    [source, setSource] = useState("qr"),
    [destination, setDestination] = useState("/quotation"),
    [qr, setQr] = useState(""),
    [link, setLink] = useState(""),
    [error, setError] = useState(""),
    [data, setData] = useState<Analytics | null>(null),
    [message, setMessage] = useState("");
  async function load() {
    const d = await staffRequest("/api/staff/analytics");
    setData(d);
  }
  useEffect(() => {
    staffRequest("/api/staff/analytics")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);
  const templates =
    language === "ne"
      ? [
          [
            "पुरानो ग्राहकसँग सम्पर्क",
            "नमस्कार, बंगलामुखी इन्टरप्राइजेजबाट सम्पर्क गरेको हुँ। तपाईंको काम कस्तो चल्दैछ? अहिले कुनै निर्माण सामग्री चाहिएको छ वा अघिल्लो सेवाबारे सुझाव छ भने सुन्न चाहन्छौँ।",
          ],
          [
            "प्रस्तावको फलोअप",
            "नमस्कार, हामीले पठाएको सामग्रीको मूल्य प्रस्ताव हेर्न पाउनुभयो? कुनै साइज, ब्रान्ड वा डेलिभरीबारे छलफल गर्नुपर्ने भए बताउनुहोस्।",
          ],
          [
            "ठेकेदार परिचय",
            "नमस्कार, हामी थाइबा, गोदावरीको बंगलामुखी इन्टरप्राइजेज हौँ। तपाईंको हालको वा आगामी कामको सामग्री सूची भए मूल्य र उपलब्धताबारे छलफल गर्न चाहन्छौँ।",
          ],
          [
            "अर्डरको विवरण पुष्टि",
            "नमस्कार, तपाईंले छलफल गर्नुभएको अर्डरको सामग्री, परिमाण, अन्तिम मूल्य, भुक्तानी र डेलिभरीको विवरण सँगै पुष्टि गरौँ।",
          ],
        ]
      : [
          [
            "Former customer reconnection",
            "Namaste, this is Bangalamukhi Enterprises in Thaiba. How is your project going? We would like to hear whether you need materials or have feedback on your previous experience with us.",
          ],
          [
            "Quotation follow-up",
            "Namaste, have you had a chance to review our material quotation? Please let us know if you would like to discuss sizes, brands, availability or delivery arrangements.",
          ],
          [
            "Contractor introduction",
            "Namaste, we are Bangalamukhi Enterprises in Thaiba, Godawari. If you have a material list for an upcoming project, we would welcome the opportunity to discuss prices and availability.",
          ],
          [
            "Order details confirmation",
            "Namaste, let us confirm the materials, quantities, final price, payment and delivery arrangements for the order we discussed.",
          ],
        ];
  return (
    <section className="growth-tools">
      <h2>
        {t(
          "Bring the next conversation to the shop.",
          "अर्को कुराकानी पसलसम्म ल्याउनुहोस्।",
        )}
      </h2>
      <div className="inquiry-detail-grid">
        <form
          className="business-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            try {
              const url = new URL(destination, business.url);
              url.searchParams.set("utm_source", source);
              url.searchParams.set("utm_medium", "qr");
              url.searchParams.set("utm_campaign", campaign);
              const QRCode = await import("qrcode");
              setQr(
                await QRCode.toDataURL(url.href, {
                  width: 320,
                  margin: 3,
                  errorCorrectionLevel: "M",
                }),
              );
              setLink(url.href);
            } catch {
              setError(
                t("Unable to generate the QR card.", "QR कार्ड बनाउन सकिएन।"),
              );
            }
          }}
        >
          <h3>{t("Printable campaign card", "प्रिन्ट गर्न मिल्ने प्रचार कार्ड")}</h3>
          <label className="field">
            {t(
              "Campaign name (no customer details)",
              "प्रचारको नाम (ग्राहक विवरण नराख्नुहोस्)",
            )}
            <input
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
              required
              maxLength={100}
              placeholder="contractor-visits-november"
            />
          </label>
          <label className="field">
            {t("Source", "माध्यम")}
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="qr">QR card</option>
              <option value="contractor_outreach">Contractor visit</option>
              <option value="former_customer">Former customer outreach</option>
              <option value="referral">Referral</option>
            </select>
          </label>
          <label className="field">
            {t("Destination", "खोलिने पृष्ठ")}
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            >
              <option value="/quotation">Request a quotation</option>
              <option value="/products">Material catalog</option>
              <option value="/contractors">Contractor inquiry</option>
            </select>
          </label>
          <button className="btn">
            {t("Create QR card", "QR कार्ड बनाउनुहोस्")}
          </button>
          <p className="fine-print">
            {t(
              "Set NEXT_PUBLIC_SITE_URL to your real domain before printing. A QR scan is not an order.",
              "प्रिन्ट गर्नुअघि NEXT_PUBLIC_SITE_URL मा वास्तविक डोमेन राख्नुहोस्। QR स्क्यान अर्डर होइन।",
            )}
          </p>
        </form>
        {qr && (
          <div>
            <article className="marketing-print-card">
              <span className="eyebrow">{settings.name}</span>
              <h2>
                {t(
                  "Building a house? Send your list.",
                  "घर बनाउँदै हुनुहुन्छ? सूची पठाउनुहोस्।",
                )}
              </h2>
              <p>{settings.address}</p>
              <Image
                src={qr}
                alt={t("Scan to request materials", "सामग्री माग्न स्क्यान गर्नुहोस्")}
                width={280}
                height={280}
                unoptimized
              />
              <strong>{settings.phone}</strong>
              <p>{link}</p>
            </article>
            <button className="btn btn-outline" onClick={() => window.print()}>
              {t("Print A4 card", "A4 कार्ड प्रिन्ट गर्नुहोस्")}
            </button>
          </div>
        )}
      </div>
      <h3>
        {t("Messages to customize and copy", "सम्पादन गरेर प्रतिलिपि गर्ने सन्देश")}
      </h3>
      <p>
        {t(
          "Review the recipient and context before sending from your usual channel. This tool does not send messages.",
          "आफूले प्रयोग गर्ने माध्यमबाट पठाउनुअघि व्यक्ति र सन्दर्भ जाँच्नुहोस्। यसले सन्देश पठाउँदैन।",
        )}
      </p>
      <div className="message-templates">
        {templates.map(([title, text]) => (
          <div key={title}>
            <h4>{title}</h4>
            <textarea
              aria-label={title}
              defaultValue={text}
              rows={4}
              onBlur={(e) => {
                e.currentTarget.dataset.message = e.currentTarget.value;
              }}
            />
            <button
              className="text-link"
              onClick={(e) => {
                const text =
                  e.currentTarget.parentElement?.querySelector("textarea")
                    ?.value || "";
                navigator.clipboard
                  .writeText(text)
                  .then(() =>
                    setMessage(
                      t(
                        "Copied. Review before sending.",
                        "प्रतिलिपि भयो। पठाउनुअघि जाँच्नुहोस्।",
                      ),
                    ),
                  )
                  .catch(() =>
                    setError(
                      t(
                        "Select and copy the text manually.",
                        "पाठ छानेर आफैँ प्रतिलिपि गर्नुहोस्।",
                      ),
                    ),
                  );
              }}
            >
              {t("Copy message", "सन्देश प्रतिलिपि गर्नुहोस्")}
            </button>
          </div>
        ))}
      </div>
      {message && <p role="status">{message}</p>}
      {owner && (
        <form
          className="business-form campaign-cost"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            try {
              await staffRequest(
                "/api/staff/analytics",
                Object.fromEntries(f.entries()),
              );
              await load();
              setMessage(t("Campaign saved.", "प्रचार विवरण सुरक्षित भयो।"));
            } catch (e) {
              setError(e instanceof Error ? e.message : "Unable to save.");
            }
          }}
        >
          <h3>{t("Record campaign expenditure", "प्रचार खर्च लेख्नुहोस्")}</h3>
          <div className="form-grid">
            <label className="field">
              {t("Exact campaign name", "प्रचारको ठ्याक्कै नाम")}
              <input name="name" required maxLength={100} />
            </label>
            <label className="field">
              {t("Source", "माध्यम")}
              <input name="source" required defaultValue="qr" />
            </label>
            <label className="field">
              {t("Total expenditure (NPR)", "कुल खर्च (रु.)")}
              <input
                name="expenditure"
                type="number"
                min="0"
                step="0.01"
                required
              />
            </label>
          </div>
          <button className="btn">
            {t("Save campaign", "प्रचार सुरक्षित गर्नुहोस्")}
          </button>
        </form>
      )}
      {data && (
        <>
          <h3>{t("Recorded activity", "लेखिएको गतिविधि")}</h3>
          <p>
            {t(
              "Latest 10,000 events and cost records; up to 200 campaigns. Clicks indicate intent, not completed conversations. Costs are estimates entered by the owner.",
              "पछिल्ला १०,००० गतिविधि र लागत; बढीमा २०० प्रचार। क्लिकले रुचि मात्र देखाउँछ, कुराकानी भएको होइन। लागत मालिकले लेखेको अनुमान हो।",
            )}
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t("Event", "गतिविधि")}</th>
                  <th>{t("Count", "सङ्ख्या")}</th>
                </tr>
              </thead>
              <tbody>
                {[...new Set(data.events.map((e) => e.event))].map((event) => (
                  <tr key={event}>
                    <td>{event}</td>
                    <td>
                      {data.events.filter((e) => e.event === event).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {owner && (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{t("Campaign", "प्रचार")}</th>
                    <th>{t("Spend (NPR)", "खर्च (रु.)")}</th>
                    <th>
                      {t(
                        "Recorded order contribution (NPR)",
                        "लेखिएको अर्डर योगदान (रु.)",
                      )}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.campaigns.map((c) => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>{c.expenditure}</td>
                      <td>
                        {(data.costs || [])
                          .filter(
                            (v) =>
                              v.quotation.state === "accepted" &&
                              v.quotation.inquiry.campaign === c.name,
                          )
                          .reduce(
                            (s, v) => s + Number(v.estimated_contribution),
                            0,
                          )
                          .toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
    </section>
  );
}
