"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "@/lib/use-translation";
import {
  quoteTotals,
  validateQuote,
  type QuoteItem,
} from "@/lib/business-domain";
import type { InquiryRecord } from "@/lib/business-records";
import { staffRequest } from "./staff-dashboard";
import { useBusiness } from "./business-provider";
export function StaffQuoteEditor({
  inquiry: r,
  onSaved,
}: {
  inquiry: InquiryRecord;
  onSaved: () => Promise<void>;
}) {
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const q = r.quotation;
  const business = useBusiness();
  const [defaultValidity] = useState(() =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kathmandu",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(Date.now() + business.quotationValidityDays * 86400000)),
  );
  const [items, setItems] = useState<QuoteItem[]>(
    q?.items?.length
      ? [...q.items].sort((a, b) => a.position - b.position)
      : r.items.length
        ? r.items.map((i) => ({
            name: i.name,
            specification: i.specification,
            quantity: i.quantity || 1,
            unit: i.unit,
            price: 0,
          }))
        : [
            {
              name: "",
              specification: "",
              quantity: 1,
              unit: "pieces",
              price: 0,
            },
          ],
  );
  const [discount, setDiscount] = useState(Number(q?.discount || 0)),
    [transport, setTransport] = useState(Number(q?.transport || 0)),
    [tax, setTax] = useState(Number(q?.tax || 0)),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false);
  const subtotal =
    Math.round(
      items.reduce(
        (s, i) => s + Math.round(i.quantity * i.price * 100) / 100,
        0,
      ) * 100,
    ) / 100;
  function change(index: number, patch: Partial<QuoteItem>) {
    setItems(items.map((i, n) => (n === index ? { ...i, ...patch } : i)));
    setSaved(false);
  }
  const closed = ["won", "completed", "lost", "cancelled"].includes(r.status);
  return (
    <form
      className="business-form quote-editor"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setSaved(false);
        setBusy(true);
        const f = new FormData(e.currentTarget);
        try {
          const data = validateQuote({
            items,
            discount,
            transport,
            tax,
            taxLabel: f.get("taxLabel"),
            validity: f.get("validity"),
            terms: f.get("terms"),
            notes: f.get("notes"),
            expectedVersion: q?.version || 0,
            state: f.get("state"),
          });
          quoteTotals(data);
          await staffRequest(`/api/staff/inquiries/${r.id}`, {
            action: "quote",
            quote: data,
          });
          setSaved(true);
          await onSaved();
        } catch (e) {
          setError(
            e instanceof Error ? e.message : "Unable to save quotation.",
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="workspace-heading">
        <div>
          <h3>
            {q?.reference ||
              t("New itemized quotation", "नयाँ विस्तृत मूल्य प्रस्ताव")}
          </h3>
          <p>
            {t(
              "Prices are entered and checked by staff. Tax defaults to zero; enter only a verified amount.",
              "मूल्य कर्मचारीले लेखेर जाँच्ने हो। कर सुरुमा शून्य हुन्छ; पुष्टि भएको रकम मात्र राख्नुहोस्।",
            )}
          </p>
        </div>
      </div>
      <fieldset disabled={closed || busy}>
        <legend className="sr-only">
          {t("Quotation items", "प्रस्तावका सामग्री")}
        </legend>
        {items.map((i, index) => (
          <div className="quote-editor-line" key={index}>
            <label className="field">
              {t("Material / brand", "सामग्री / ब्रान्ड")}
              <input
                value={i.name}
                required
                maxLength={200}
                onChange={(e) => change(index, { name: e.target.value })}
              />
            </label>
            <label className="field">
              {t("Size / specification", "साइज / विवरण")}
              <input
                value={i.specification}
                maxLength={500}
                onChange={(e) =>
                  change(index, { specification: e.target.value })
                }
              />
            </label>
            <label className="field">
              {t("Quantity", "परिमाण")}
              <input
                type="number"
                min="0.001"
                max="100000"
                step="any"
                value={i.quantity}
                onChange={(e) =>
                  change(index, { quantity: Number(e.target.value) })
                }
                required
              />
            </label>
            <label className="field">
              {t("Unit", "एकाइ")}
              <input
                value={i.unit}
                maxLength={25}
                required
                onChange={(e) => change(index, { unit: e.target.value })}
              />
            </label>
            <label className="field">
              {t("Unit price (NPR)", "प्रति एकाइ मूल्य (रु.)")}
              <input
                type="number"
                min="0"
                max="10000000"
                step="0.01"
                value={i.price}
                required
                onChange={(e) =>
                  change(index, { price: Number(e.target.value) })
                }
              />
            </label>
            <strong className="quote-line-total">
              NPR {(i.quantity * i.price).toFixed(2)}
            </strong>
            <button
              className="icon-btn"
              type="button"
              disabled={items.length === 1}
              aria-label={t("Remove quotation line", "प्रस्तावको पङ्क्ति हटाउनुहोस्")}
              onClick={() => setItems(items.filter((_, n) => n !== index))}
            >
              <Trash2 size={17} />
            </button>
          </div>
        ))}
        <button
          className="text-link"
          type="button"
          onClick={() =>
            setItems([
              ...items,
              {
                name: "",
                specification: "",
                quantity: 1,
                unit: "pieces",
                price: 0,
              },
            ])
          }
        >
          <Plus size={17} />
          {t("Add quotation line", "प्रस्तावमा पङ्क्ति थप्नुहोस्")}
        </button>
        <div className="form-grid quote-adjustments">
          <label className="field">
            {t("Discount (NPR)", "छुट (रु.)")}
            <input
              type="number"
              min="0"
              step="0.01"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
          </label>
          <label className="field">
            {t("Customer transport charge (NPR)", "ग्राहकको ढुवानी शुल्क (रु.)")}
            <input
              type="number"
              min="0"
              step="0.01"
              value={transport}
              onChange={(e) => setTransport(Number(e.target.value))}
            />
          </label>
          <label className="field">
            {t("Verified tax amount (NPR)", "पुष्टि भएको कर रकम (रु.)")}
            <input
              type="number"
              min="0"
              step="0.01"
              value={tax}
              onChange={(e) => setTax(Number(e.target.value))}
            />
          </label>
          <label className="field">
            {t("Tax description", "करको विवरण")}
            <input
              name="taxLabel"
              defaultValue={q?.tax_label || ""}
              maxLength={100}
              required={tax > 0}
            />
          </label>
          <label className="field">
            {t("Valid until", "मान्य हुने मिति")}
            <input
              type="date"
              name="validity"
              defaultValue={q?.valid_until || defaultValidity}
              required
            />
          </label>
          <label className="field">
            {t("Save as", "यस रूपमा राख्नुहोस्")}
            <select
              name="state"
              defaultValue={q?.state === "issued" ? "issued" : "draft"}
            >
              <option value="draft">{t("Draft", "मस्यौदा")}</option>
              <option value="issued">
                {t("Issued quotation", "जारी गरिएको प्रस्ताव")}
              </option>
            </select>
          </label>
        </div>
        <label className="field">
          {t("Payment and availability terms", "भुक्तानी र उपलब्धताका सर्त")}
          <textarea
            name="terms"
            maxLength={3000}
            defaultValue={
              q?.terms ||
              "Availability, transport timing and payment arrangements require shop confirmation."
            }
          />
        </label>
        <label className="field">
          {t("Notes shown to customer", "ग्राहकलाई देखिने टिप्पणी")}
          <textarea
            name="notes"
            maxLength={3000}
            defaultValue={q?.notes || ""}
          />
        </label>
        <div className="quote-total">
          <span>
            {t("Subtotal", "सामग्रीको जम्मा")}: NPR {subtotal.toFixed(2)}
          </span>
          <strong>
            {t("Total", "कुल")}: NPR{" "}
            {(subtotal - discount + transport + tax).toFixed(2)}
          </strong>
        </div>
        <p className="fine-print">
          {t(
            "Issuing saves a quotation. It does not send a message or confirm an order. Share it with the customer and record their decision separately.",
            "जारी गर्दा प्रस्ताव सुरक्षित हुन्छ। यसले सन्देश पठाउँदैन वा अर्डर पुष्टि गर्दैन। ग्राहकलाई पठाएर निर्णय छुट्टै लेख्नुहोस्।",
          )}
        </p>
        <button className="btn" disabled={closed || busy}>
          {busy
            ? t("Saving…", "सुरक्षित गर्दै…")
            : t("Save quotation", "प्रस्ताव सुरक्षित गर्नुहोस्")}
        </button>
      </fieldset>
      {closed && (
        <p>
          {t(
            "This inquiry is closed for quotation edits.",
            "यो अनुरोधको प्रस्ताव संशोधन बन्द छ।",
          )}
        </p>
      )}
      {saved && (
        <p role="status">{t("Quotation saved.", "प्रस्ताव सुरक्षित भयो।")}</p>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
    </form>
  );
}
