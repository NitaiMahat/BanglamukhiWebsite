"use client";
import { useTranslation } from "@/lib/use-translation";

import { useState, type FormEvent } from "react";
import Link from "@/components/site-link";
import { Upload, CheckCircle2 } from "lucide-react";
import type { QuoteLine, Quotation } from "@/lib/types";

import { roundMoney, validateOffer } from "@/lib/commerce";
import { saveQuote, useStore } from "@/lib/store";
import { normalizeDigits } from "@/lib/locale";
export function OfferForm({
  lines,
  clearBasket = false,
  onComplete,
  bulk = false,
}: {
  lines: QuoteLine[];
  clearBasket?: boolean;
  onComplete?: (q: Quotation) => void;
  bulk?: boolean;
}) {
  const { tr, money } = useTranslation();
  const { language } = useStore();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const total = roundMoney(lines.reduce((s, l) => s + l.price * l.quantity, 0));
  const single = lines.length === 1 && !bulk;
  const [offer, setOffer] = useState(single ? lines[0]?.price || 0 : total),
    [error, setError] = useState(""),
    [saved, setSaved] = useState<Quotation | null>(null),
    [attachment, setAttachment] = useState<Quotation["attachment"]>();
  const offeredTotal = roundMoney(
    single ? offer * (lines[0]?.quantity || 0) : offer,
  );
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const customer = String(form.get("customer") || "").trim(),
      phone = normalizeDigits(String(form.get("phone") || "").trim()),
      address = String(form.get("address") || "").trim();
    const issue = validateOffer(lines, offeredTotal);
    if (issue) {
      setError(issue);
      return;
    }
    if (
      customer.length < 2 ||
      address.length < 5 ||
      !/^[+\d\s()-]{7,20}$/.test(phone) ||
      phone.replace(/\D/g, "").length < 7
    ) {
      setError(
        "Enter your name, a valid contact number, and a delivery location with at least 5 characters.",
      );
      return;
    }
    const quote: Quotation = {
      kind: bulk ? "price-request" : "offer",
      id: `BE-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      created: new Date().toISOString(),
      items: lines.map((l) => ({ ...l })),
      originalTotal: total,
      offeredTotal,
      status: "pending",
      customer,
      phone,
      address,
      notes: [
        form.get("uncertain")
          ? "Please help me confirm the sizes or quantities."
          : "",
        String(form.get("notes") || "").trim(),
      ]
        .filter(Boolean)
        .join("\n"),
      attachment,
      history: [
        {
          message: bulk
            ? "Bulk quotation requested; awaiting supplier review"
            : "Customer offer submitted; awaiting supplier review",
          at: new Date().toISOString(),
        },
      ],
    };
    saveQuote(quote, clearBasket);
    setSaved(quote);
    onComplete?.(quote);
  }
  if (saved)
    return (
      <div className="success-state" role="status">
        <CheckCircle2 size={44} />
        <h2>{tr(t("Sample request saved.", "नमुना अनुरोध सुरक्षित भयो।"))}</h2>
        <p>
          {tr("Reference ")}
          <strong>{saved.id}</strong>
        </p>
        <p>
          {tr(
            t(
              "This preview has not sent your request to the shop. It is saved on this device only. For a real inquiry, visit Rabi Mahat in Thaiba until the business phone is added.",
              "यो नमुना अनुरोध पसलमा पठाइएको छैन। यो यही उपकरणमा मात्र सुरक्षित छ। वास्तविक जानकारीका लागि फोन नम्बर थपिनुअघि थाइबामा रवि महतलाई भेट्नुहोस्।",
            ),
          )}
        </p>
        <Link className="btn" href="/quotation">
          {tr(t("View my requests", "मेरा अनुरोध हेर्नुहोस्"))}
        </Link>
      </div>
    );
  return (
    <form onSubmit={submit} className="offer-form">
      <div className="offer-summary">
        <div>
          <span>
            {tr(
              t(
                "Sample estimate, not the final price",
                "नमुना हिसाब, अन्तिम मूल्य होइन",
              ),
            )}
          </span>
          <strong>{tr(money(total))}</strong>
        </div>
        <div>
          <span>
            {tr(single ? t("Quantity", "परिमाण") : t("Materials", "सामग्री"))}
          </span>
          <strong>
            {tr(
              single
                ? `${tr(lines[0].quantity)} ${tr(lines[0].unit)}`
                : t(
                    `${lines.length} ${lines.length === 1 ? "item" : "items"}`,
                    `${lines.length} प्रकारका सामग्री`,
                  ),
            )}
          </strong>
        </div>
      </div>
      {!bulk && (
        <>
          <label className="field">
            {tr(
              bulk
                ? t("Requested total (NPR)", "अनुरोध गरिएको कुल मूल्य (रु.)")
                : single
                  ? t(
                      `Your offer per ${lines[0].unit} (NPR)`,
                      `प्रति ${tr(lines[0].unit)} तपाईंको प्रस्ताव (रु.)`,
                    )
                  : t("Your combined offer (NPR)", "तपाईंको संयुक्त प्रस्ताव (रु.)"),
            )}
            <input
              required
              type="number"
              min={
                single
                  ? roundMoney(lines[0].price * 0.5)
                  : roundMoney(total * 0.5)
              }
              max={single ? lines[0].price : total}
              step="0.01"
              value={offer || ""}
              onChange={(e) => setOffer(+e.target.value)}
            />
          </label>
          <div className="savings-summary">
            <div>
              <span>{tr(t("Offered total", "प्रस्तावित कुल मूल्य"))}</span>
              <strong>{tr(money(offeredTotal))}</strong>
            </div>
            <div>
              <span>{tr(t("Potential savings", "सम्भावित बचत"))}</span>
              <strong>{tr(money(Math.max(0, total - offeredTotal)))}</strong>
            </div>
          </div>
          <p className="fine-print">
            {tr(
              "Offers are reviewed personally. No automatic acceptance. Delivery and VAT will be confirmed separately.",
            )}
          </p>
        </>
      )}
      {bulk && (
        <p className="plain-form-help">
          {tr(
            t(
              "You do not need to suggest a price. Tell us your name, number and area. Asking for a price does not place an order.",
              "तपाईंले मूल्य प्रस्ताव गर्नुपर्दैन। नाम, नम्बर र आफ्नो ठाउँ लेख्नुहोस्। मूल्य सोध्दैमा अर्डर हुँदैन।",
            ),
          )}
        </p>
      )}
      <div className="form-grid">
        <label className="field">
          {tr(t("Your name", "तपाईंको नाम"))}
          <input
            name="customer"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            placeholder={tr("Full name")}
            required
          />
        </label>
        <label className="field">
          {tr(t("Contact number", "सम्पर्क नम्बर"))}
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            minLength={7}
            maxLength={20}
            placeholder={tr("Your phone number")}
            required
          />
        </label>
      </div>
      <label className="field">
        {tr(t("Your area / pickup location", "तपाईंको ठाउँ / सामान लिने ठाउँ"))}
        <textarea
          name="address"
          autoComplete="street-address"
          minLength={5}
          maxLength={500}
          placeholder={tr("For example: Thaiba, Godawari")}
          required
          rows={2}
        />
      </label>
      <label className="check-label uncertainty-check">
        <input name="uncertain" type="checkbox" />
        {tr(
          t(
            "I need help with sizes or quantities",
            "साइज वा परिमाणबारे सहयोग चाहिन्छ",
          ),
        )}
      </label>
      <details className="optional-details">
        <summary>
          {tr(
            t(
              "Add a note or material list (optional)",
              "थप विवरण वा सामग्री सूची राख्नुहोस् (ऐच्छिक)",
            ),
          )}
        </summary>
        <label className="field">
          {tr(t("Additional notes", "थप विवरण"))}
          <textarea
            name="notes"
            maxLength={1500}
            placeholder={tr(
              "Preferred delivery, project requirements, or questions",
            )}
            rows={2}
          />
        </label>
        <label className="field upload-label">
          <Upload size={19} />
          {tr(
            t("Attach a material list or BOQ", "सामग्री सूची वा BOQ संलग्न गर्नुहोस्"),
          )}
          <input
            type="file"
            className="sr-only"
            accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.csv,.txt,.doc,.docx"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setError("");
              setAttachment(undefined);
              if (!f) return;
              if (
                f.size > 5 * 1024 * 1024 ||
                !/\.(pdf|jpe?g|png|xlsx?|csv|txt|docx?)$/i.test(f.name)
              ) {
                setError(
                  "Choose a PDF, image, spreadsheet, document or text file up to 5 MB.",
                );
                e.target.value = "";
                return;
              }
              setAttachment({ name: f.name, size: f.size, type: f.type });
            }}
          />
          <small>
            {tr(
              attachment
                ? `${attachment.name} · ${Math.ceil(attachment.size / 1024)} KB`
                : "Up to 5 MB. Demo saves file name and size only; file content is not uploaded.",
            )}
          </small>
        </label>
      </details>
      {error && (
        <p className="form-error" role="alert">
          {tr(error)}
        </p>
      )}
      <p className="fine-print">
        {tr(
          t(
            "Preview only: this request stays on this device and is not sent to the shop. Use sample contact details.",
            "यो नमुना मात्र हो: अनुरोध यही उपकरणमा रहन्छ र पसलमा पठाइँदैन। नमुना सम्पर्क विवरण प्रयोग गर्नुहोस्।",
          ),
        )}
        {tr(" ")}
        <Link href="/privacy">{tr("Privacy & demo terms")}</Link>
      </p>
      <button type="submit" className="btn full">
        {tr(
          bulk
            ? t("Save sample price request", "नमुना मूल्य अनुरोध सुरक्षित गर्नुहोस्")
            : t("Submit offer for review", "समीक्षाका लागि प्रस्ताव पठाउनुहोस्"),
        )}
      </button>
    </form>
  );
}
