"use client";
import { useTranslation } from "@/lib/use-translation";

import { useState } from "react";
import Link from "@/components/site-link";
import { productHref } from "@/lib/links";
import {
  Trash2,
  FileText,
  ShoppingBag,
  Printer,
  Handshake,
  Check,
  X,
} from "lucide-react";
import {
  useStore,
  removeItem,
  setQuantity,
  saveQuote,
  notify,
} from "@/lib/store";
import { business } from "@/lib/config";
import type { Quotation, QuoteLine } from "@/lib/types";
import { transitionQuote, allowsFractionalQuantity } from "@/lib/commerce";
import { Modal, Empty } from "./ui";
import { OfferForm } from "./offer-form";
import { localizeNotes } from "@/lib/i18n";
export function QuotationPage() {
  const { tr, money, dateTime } = useTranslation();
  const { basket, products, quotes, language } = useStore();
  const [mode, setMode] = useState<"offer" | "bulk" | null>(null),
    [preview, setPreview] = useState<Quotation | null>(null);
  const lines: QuoteLine[] = basket.flatMap((b) => {
    const p = products.find((p) => p.id === b.productId);
    return p ? [{ ...b, name: p.name, price: p.price, unit: p.unit }] : [];
  });
  const total = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const respond = (q: Quotation, accept: boolean) => {
    try {
      saveQuote(
        transitionQuote(q, accept ? "customer-accept" : "customer-reject"),
      );
    } catch (e) {
      notify((e as Error).message);
    }
  };
  return (
    <div className="container quotation-page">
      <div className="quotation-layout">
        <section>
          <div className="section-heading">
            <h2>
              {tr(
                language === "en" ? "Your material list" : "तपाईंको सामग्री सूची",
              )}
            </h2>
            <span>
              {tr(lines.length)} {tr(" items")}
            </span>
          </div>
          {lines.length ? (
            <div className="basket-list">
              {lines.map((l) => (
                <article className="basket-row" key={l.productId + l.variant}>
                  <div>
                    <Link
                      href={productHref(
                        products.find((p) => p.id === l.productId)!,
                      )}
                    >
                      <h3>{tr(l.name)}</h3>
                    </Link>
                    <small>
                      {tr(l.variant)} · {tr(money(l.price))} / {tr(l.unit)}
                    </small>
                  </div>
                  <label className="field basket-qty">
                    {tr("Quantity (")}
                    {tr(l.unit)})
                    <input
                      aria-label={tr("Quantity for {v0}", { v0: l.name })}
                      type="number"
                      min="1"
                      max="100000"
                      step={allowsFractionalQuantity(l.unit) ? ".01" : "1"}
                      value={l.quantity}
                      onChange={(e) =>
                        setQuantity(l.productId, l.variant, +e.target.value)
                      }
                    />
                  </label>
                  <strong>{tr(money(l.price * l.quantity))}</strong>
                  <button
                    className="icon-btn danger"
                    aria-label={tr("Remove {v0}", { v0: l.name })}
                    onClick={() => removeItem(l.productId, l.variant)}
                  >
                    <Trash2 size={18} />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <Empty title={tr("Your material list is empty.")}>
              <ShoppingBag size={36} />
              <p>
                {tr(
                  "Choose the materials you need and press “Add to list”. Then return here to ask for a price. If you are unsure, ask Rabi for help.",
                )}
              </p>
              <Link className="btn" href="/products">
                {tr("Choose materials")}
              </Link>
            </Empty>
          )}
          <Link className="text-link" href="/products">
            {tr("+ Add more materials")}
          </Link>
        </section>
        <aside className="quote-summary">
          <span className="eyebrow">{tr("YOUR PROJECT, TOGETHER")}</span>
          <h2>
            {tr(
              language === "ne"
                ? "मूल्य सोध्न तयार हुनुहुन्छ?"
                : "Ready to ask for a price?",
            )}
          </h2>
          <div>
            <span>{tr("Sample material total")}</span>
            <strong>{tr(money(total))}</strong>
          </div>
          <div>
            <span>{tr("VAT & delivery")}</span>
            <span>{tr("To be confirmed")}</span>
          </div>
          <div className="summary-total">
            <span>{tr("Estimated total")}</span>
            <strong>{tr(money(total))}</strong>
          </div>
          <button
            className="btn full"
            disabled={!lines.length}
            onClick={() => setMode("bulk")}
          >
            <FileText size={18} />
            {tr(language === "ne" ? "मूल्य सोध्नुहोस्" : "Ask for a price")}
          </button>
          <p className="plain-form-help">
            {tr(
              language === "ne"
                ? "आफ्नो नाम, नम्बर र ठाउँ लेख्नुहोस्। यहाँ पैसा तिर्नुपर्दैन।"
                : "Give your name, phone number and area. You do not pay here or have to suggest a price.",
            )}
          </p>
          <details className="optional-details optional-negotiation">
            <summary>
              {tr(
                language === "ne"
                  ? "आफ्नो मूल्य प्रस्ताव गर्न चाहनुहुन्छ? (ऐच्छिक)"
                  : "Want to suggest your own price? (optional)",
              )}
            </summary>
            <button
              className="btn btn-outline full"
              disabled={!lines.length}
              onClick={() => setMode("offer")}
            >
              <Handshake size={18} />
              {tr("Make a combined offer")}
            </button>
          </details>
          <p className="fine-print">
            {tr(
              "No account required. Our team reviews your quantities, price and delivery needs. Demo inventory does not reserve stock.",
            )}
          </p>
        </aside>
      </div>
      <section id="my-quotations" className="my-quotations">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {tr("EVERY CONVERSATION, IN ONE PLACE")}
            </span>
            <h2>
              {tr(language === "en" ? "My price requests" : "मेरा मूल्य अनुरोधहरू")}
            </h2>
          </div>
        </div>
        {quotes.length ? (
          <div className="quote-history-list">
            {quotes.map((q) => (
              <article className="quote-history-card" key={q.id}>
                <div className="quote-history-head">
                  <div>
                    <h3>{q.id}</h3>
                    <small>
                      {dateTime(q.created)} ·{tr(" ")}
                      {tr(q.items.length)} {tr(" materials · ")}
                      {q.customer}
                    </small>
                  </div>
                  <span className={`status status-${q.status}`}>
                    {tr(
                      language === "ne"
                        ? {
                            pending: "रविको समीक्षाको प्रतीक्षामा",
                            countered: "रविबाट नयाँ मूल्य",
                            confirmed: "मूल्यमा सहमति भयो",
                            rejected: "सहमति भएन",
                          }[q.status]
                        : {
                            pending: "Waiting for Rabi",
                            countered: "New price from Rabi",
                            confirmed: "Price agreed",
                            rejected: "Not agreed",
                          }[q.status],
                    )}
                  </span>
                </div>
                <div className="quote-amounts">
                  <div>
                    <span>{tr("Listed total")}</span>
                    <strong>{tr(money(q.originalTotal))}</strong>
                  </div>
                  <div>
                    <span>
                      {tr(
                        q.kind === "price-request"
                          ? "Sample estimate"
                          : "Your suggested price",
                      )}
                    </span>
                    <strong>{tr(money(q.offeredTotal))}</strong>
                  </div>
                  {q.counterTotal !== undefined && (
                    <div>
                      <span>{tr("Rabi’s suggested price")}</span>
                      <strong>{tr(money(q.counterTotal))}</strong>
                    </div>
                  )}
                </div>
                <p className="fine-print">
                  {tr(
                    language === "ne"
                      ? "यो नमुना विवरण यही उपकरणमा छ; पसलमा पठाइएको छैन।"
                      : "Preview record: saved on this device, not sent to the shop.",
                  )}
                </p>
                <p className="fine-print">
                  {tr("Delivery: ")}
                  {q.address}
                </p>
                {q.attachment && (
                  <p className="fine-print">
                    {tr("BOQ demo attachment: ")}
                    {q.attachment.name} (
                    {tr(Math.ceil(q.attachment.size / 1024))}{" "}
                    {tr(" KB; metadata only)")}
                  </p>
                )}
                <details>
                  <summary>{tr("View conversation history")}</summary>
                  <ol className="history-timeline">
                    {q.history.map((h, i) => (
                      <li key={i}>
                        {tr(h.message)}
                        <small>{dateTime(h.at)}</small>
                      </li>
                    ))}
                  </ol>
                </details>
                <div className="quote-actions">
                  {q.status === "countered" && (
                    <>
                      <button className="btn" onClick={() => respond(q, true)}>
                        <Check size={17} />
                        {tr("Accept this price")}
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => respond(q, false)}
                      >
                        <X size={17} />
                        {tr("Decline this price")}
                      </button>
                    </>
                  )}
                  <button
                    className="btn btn-outline"
                    onClick={() => setPreview(q)}
                  >
                    <Printer size={17} />
                    {tr("View / print quotation")}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="notice">
            {tr(
              "Your sample price requests will appear here. They are saved on this device, not sent to the shop. No account or payment is needed.",
            )}
          </p>
        )}
      </section>
      <Modal
        open={!!mode}
        onClose={() => setMode(null)}
        title={tr(
          mode === "bulk"
            ? "Ask for a price"
            : "Suggest your own price (optional)",
        )}
      >
        {mode && (
          <OfferForm
            key={mode}
            lines={lines}
            clearBasket
            bulk={mode === "bulk"}
            onComplete={() => {
              setMode(null);
              requestAnimationFrame(() =>
                document
                  .getElementById("my-quotations")
                  ?.scrollIntoView({ block: "start" }),
              );
            }}
          />
        )}
      </Modal>
      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={tr("Quotation document")}
      >
        {preview && (
          <>
            <div className="printable-quote">
              <div className="print-brand">
                {tr("BANGALAMUKHI")}
                <span>{tr("ENTERPRISES")}</span>
              </div>
              <p>
                {tr(business.address)}
                <br />
                {tr("Contact: Rabi Mahat")}
                {tr(business.phone ? ` · ${business.phone}` : "")}
              </p>
              <div className="print-title">
                <h2>
                  {tr(
                    preview.status === "confirmed"
                      ? "Confirmed quotation"
                      : "Quotation request",
                  )}
                </h2>
                <span>{preview.id}</span>
              </div>
              <p>
                {tr("Prepared for: ")}
                <strong>{preview.customer}</strong>
                <br />
                {preview.phone}
                <br />
                {tr("Delivery: ")}
                {preview.address}
                <br />
                {tr("Date: ")}
                {dateTime(preview.created, true)}
                <br />
                {tr("Status: ")}
                {tr(preview.status)}
              </p>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>{tr("Material / variant")}</th>
                      <th>{tr("Quantity")}</th>
                      <th>{tr("Unit rate")}</th>
                      <th>{tr("Line total")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.items.map((l, i) => (
                      <tr key={i}>
                        <td>
                          {tr(l.name)}
                          <small>{tr(l.variant)}</small>
                        </td>
                        <td>
                          {tr(l.quantity)} {tr(l.unit)}
                        </td>
                        <td>{tr(money(l.price))}</td>
                        <td>{tr(money(l.price * l.quantity))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="print-totals">
                <p>
                  {tr("Listed material total")}
                  {tr(" ")}
                  <strong>{tr(money(preview.originalTotal))}</strong>
                </p>
                <p>
                  {tr(
                    preview.kind === "price-request"
                      ? "Requested estimate"
                      : "Customer offered total",
                  )}
                  {tr(" ")}
                  <strong>{tr(money(preview.offeredTotal))}</strong>
                </p>
                {preview.counterTotal !== undefined && (
                  <p>
                    {tr("Supplier counter total")}
                    {tr(" ")}
                    <strong>{tr(money(preview.counterTotal))}</strong>
                  </p>
                )}
                <p className="summary-total">
                  {tr(
                    preview.status === "confirmed"
                      ? "Agreed material total"
                      : "Requested material total",
                  )}
                  {tr(" ")}
                  <strong>
                    {tr(
                      money(
                        preview.status === "confirmed"
                          ? (preview.counterTotal ?? preview.offeredTotal)
                          : preview.offeredTotal,
                      ),
                    )}
                  </strong>
                </p>
              </div>
              {preview.notes && (
                <p>
                  {tr("Notes: ")}
                  {localizeNotes(preview.notes, language)}
                </p>
              )}
              <p className="fine-print">
                {tr(
                  "DEMO DOCUMENT · No payment is due through this website. VAT, freight, delivery timing and availability require supplier confirmation. Illustrative pricing. No digital signature or legally binding acceptance.",
                )}
              </p>
            </div>
            <button
              className="btn full no-print"
              onClick={() => window.print()}
            >
              <Printer size={17} />
              {tr("Print / Save as PDF")}
            </button>
          </>
        )}
      </Modal>
    </div>
  );
}
