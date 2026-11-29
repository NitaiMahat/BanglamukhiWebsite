import type { QuoteRecord } from "@/lib/business-records";
import type { PublicBusinessSettings } from "@/lib/business-settings";
export function QuoteSheet({
  quote: q,
  customer,
  business,
  language,
  expired,
}: {
  quote: QuoteRecord;
  customer: string;
  business: PublicBusinessSettings;
  language: "en" | "ne";
  expired: boolean;
}) {
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  return (
    <article className="quote-document">
      <header>
        <div>
          <span className="eyebrow">{business.name}</span>
          <h1>{t("Material quotation", "सामग्रीको मूल्य प्रस्ताव")}</h1>
          <p>
            {business.address}
            <br />
            {business.phone}
          </p>
        </div>
        <div>
          <strong>{q.reference}</strong>
          <p>
            {t("Revision", "संशोधन")}: {q.version}
            <br />
            {t("Valid until", "मान्य मिति")}: {q.valid_until}
            <br />
            {t("Status", "अवस्था")}: {q.state}
          </p>
        </div>
      </header>
      <p>
        <strong>{t("Prepared for", "प्रस्ताव प्राप्तकर्ता")}:</strong> {customer}
      </p>
      {expired && (
        <p className="notice">
          {t(
            "This quotation has expired. Please request updated pricing.",
            "यो प्रस्तावको म्याद सकिएको छ। नयाँ मूल्य माग्नुहोस्।",
          )}
        </p>
      )}
      {q.state === "draft" && (
        <p className="notice">
          {t("DRAFT — for review only", "मस्यौदा — समीक्षाका लागि मात्र")}
        </p>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t("Material & specification", "सामग्री र विवरण")}</th>
              <th>{t("Qty", "परिमाण")}</th>
              <th>{t("Unit", "एकाइ")}</th>
              <th>{t("Rate (NPR)", "दर (रु.)")}</th>
              <th>{t("Amount (NPR)", "रकम (रु.)")}</th>
            </tr>
          </thead>
          <tbody>
            {[...q.items]
              .sort((a, b) => a.position - b.position)
              .map((i, index) => (
                <tr key={index}>
                  <td>
                    <strong>{i.name}</strong>
                    <small>{i.specification}</small>
                  </td>
                  <td>{i.quantity}</td>
                  <td>{i.unit}</td>
                  <td>{Number(i.price).toFixed(2)}</td>
                  <td>{Number(i.line_total).toFixed(2)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <dl className="document-totals">
        <div>
          <dt>{t("Subtotal", "सामग्रीको जम्मा")}</dt>
          <dd>NPR {Number(q.subtotal).toFixed(2)}</dd>
        </div>
        <div>
          <dt>{t("Discount", "छुट")}</dt>
          <dd>NPR {Number(q.discount).toFixed(2)}</dd>
        </div>
        <div>
          <dt>{t("Transport charge", "ढुवानी शुल्क")}</dt>
          <dd>NPR {Number(q.transport).toFixed(2)}</dd>
        </div>
        <div>
          <dt>
            {q.tax_label ||
              t(
                "Tax not added; confirm with shop",
                "कर थपिएको छैन; पसलसँग पुष्टि गर्नुहोस्",
              )}
          </dt>
          <dd>NPR {Number(q.tax).toFixed(2)}</dd>
        </div>
        <div className="document-grand-total">
          <dt>{t("Total", "कुल")}</dt>
          <dd>NPR {Number(q.total).toFixed(2)}</dd>
        </div>
      </dl>
      <h2>{t("Terms & availability", "सर्त र उपलब्धता")}</h2>
      <p className="preserve-lines">{q.terms}</p>
      <p className="preserve-lines">{q.notes}</p>
      <footer>
        {t(
          "A quotation is not an order confirmation or stock reservation. Confirm availability, delivery and payment arrangements with the shop. Previous prices do not apply to a new request.",
          "मूल्य प्रस्ताव अर्डर पुष्टि वा सामान छुट्याएको प्रमाण होइन। उपलब्धता, डेलिभरी र भुक्तानी पसलसँग पुष्टि गर्नुहोस्। नयाँ अनुरोधमा पुरानो मूल्य लागू हुँदैन।",
        )}
      </footer>
    </article>
  );
}
