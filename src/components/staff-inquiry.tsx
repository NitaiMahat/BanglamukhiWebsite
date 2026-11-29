"use client";
import { useEffect, useState } from "react";
import { Phone, FileText } from "lucide-react";
import { inquiryStatuses, type InquiryStatus } from "@/lib/business-domain";
import type { InquiryRecord, CostRecord } from "@/lib/business-records";
import { useTranslation } from "@/lib/use-translation";
import { staffRequest } from "./staff-dashboard";
import { StaffQuoteEditor } from "./staff-quote-editor";
const neStatuses = [
  "नयाँ",
  "सम्पर्क भयो",
  "प्रस्ताव बनाउँदै",
  "प्रस्ताव पठाइयो",
  "फलोअप आवश्यक",
  "अर्डर पुष्टि",
  "पूरा भयो",
  "गुम्यो",
  "रद्द",
];
const enStatuses = [
  "New",
  "Contacted",
  "Preparing quotation",
  "Quotation sent",
  "Follow-up required",
  "Order confirmed",
  "Completed",
  "Lost",
  "Cancelled",
];
export function statusLabel(status: InquiryStatus, language: string) {
  return (
    (language === "ne" ? neStatuses : enStatuses)[
      inquiryStatuses.indexOf(status)
    ] || status
  );
}
export function InquiryWorkspace({
  inquiry: r,
  owner,
  onBack,
  onSaved,
}: {
  inquiry: InquiryRecord;
  owner: boolean;
  onBack: () => void;
  onSaved: () => Promise<void>;
}) {
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("requirements"),
    [share, setShare] = useState("");
  async function action(data: unknown) {
    setError("");
    setBusy(true);
    try {
      await staffRequest(`/api/staff/inquiries/${r.id}`, data);
      await onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="inquiry-workspace">
      <button className="text-link" onClick={onBack}>
        {t("All inquiries", "सबै अनुरोध")}
      </button>
      <div className="workspace-heading">
        <div>
          <span className="eyebrow">{r.reference}</span>
          <h2>{r.customer.name}</h2>
          <p>
            {r.project_location} · {r.source}
            {r.campaign ? ` / ${r.campaign}` : ""}
          </p>
        </div>
        {r.customer.phone && (
          <a className="btn" href={`tel:${r.customer.phone}`}>
            <Phone size={17} />
            {r.customer.phone}
          </a>
        )}
      </div>
      <nav
        className="workspace-tabs"
        aria-label={t("Inquiry sections", "अनुरोधको विवरण")}
      >
        {[
          ["requirements", t("Requirements & follow-up", "आवश्यकता र फलोअप")],
          ["quotation", t("Quotation", "मूल्य प्रस्ताव")],
          ...(owner ? [["costs", t("Private costs", "गोप्य लागत")]] : []),
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-current={tab === id ? "page" : undefined}
          >
            {label}
          </button>
        ))}
      </nav>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {tab === "requirements" && (
        <div className="inquiry-detail-grid">
          <div>
            <div className="requirements-sheet">
              <h3>{t("Requested materials", "मागिएको सामग्री")}</h3>
              <p className="preserve-lines">{r.requirements}</p>
              {r.items.map((i, index) => (
                <p key={index}>
                  <strong>{i.name}</strong> ·{" "}
                  {i.quantity ?? t("Confirm quantity", "परिमाण पुष्टि गर्नुपर्ने")}{" "}
                  {i.unit}
                  <br />
                  {i.specification}
                </p>
              ))}
              <p>{r.delivery}</p>
              <p>{r.notes}</p>
              {r.attachments.map((a) => (
                <a
                  className="attachment-link"
                  key={a.id}
                  href={`/api/staff/attachments/${a.id}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FileText size={18} />
                  {a.name} ({Math.ceil(a.bytes / 1024)} KB)
                </a>
              ))}
            </div>
            <h3>{t("History", "इतिहास")}</h3>
            <ol className="activity-history">
              {[...r.history]
                .sort((a, b) => a.created_at.localeCompare(b.created_at))
                .map((h, index) => (
                  <li key={index}>
                    <strong>
                      {statusLabel(h.status as InquiryStatus, language)}
                    </strong>
                    <small>
                      {new Date(h.created_at).toLocaleString(
                        language === "ne" ? "ne-NP" : "en-NP",
                      )}
                    </small>
                    <p>{h.note}</p>
                  </li>
                ))}
            </ol>
          </div>
          <div>
            <form
              key={r.updated_at}
              className="business-form"
              onSubmit={async (e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                await action({
                  action: "update",
                  status: f.get("status"),
                  note: f.get("note"),
                  due: f.get("due")
                    ? new Date(String(f.get("due"))).toISOString()
                    : null,
                  lostReason: f.get("lostReason"),
                });
              }}
            >
              <h3>{t("Next step", "अर्को काम")}</h3>
              <label className="field">
                {t("Status", "अवस्था")}
                <select name="status" defaultValue={r.status}>
                  {inquiryStatuses.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel(s, language)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                {t("Internal note", "आन्तरिक टिप्पणी")}
                <textarea name="note" maxLength={2000} />
              </label>
              <label className="field">
                {t(
                  "Follow-up date and time (your local time)",
                  "फलोअप मिति र समय (तपाईंको स्थानीय समय)",
                )}
                <input name="due" type="datetime-local" />
              </label>
              <label className="field">
                {t("Reason if lost", "गुमेको भए कारण")}
                <input
                  name="lostReason"
                  defaultValue={r.lost_reason}
                  maxLength={500}
                />
              </label>
              <p className="fine-print">
                {t(
                  "Order confirmed records a purchase against a valid issued quotation. Issuing a quotation alone does not record an order.",
                  "मान्य प्रस्तावको आधारमा अर्डर पुष्टि गर्दा खरिद लेखिन्छ। प्रस्ताव बनाउँदैमा अर्डर हुँदैन।",
                )}
              </p>
              <button className="btn full" disabled={busy}>
                {t("Save update", "अद्यावधिक सुरक्षित गर्नुहोस्")}
              </button>
            </form>
            <div className="followup-list">
              <h3>{t("Pending follow-ups", "बाँकी फलोअप")}</h3>
              {r.followups
                .filter((f) => !f.done)
                .map((f) => (
                  <div key={f.id}>
                    <p>
                      {new Date(f.due_at).toLocaleString(
                        language === "ne" ? "ne-NP" : "en-NP",
                      )}
                      <br />
                      {f.note}
                    </p>
                    <button
                      className="text-link"
                      disabled={busy}
                      onClick={() =>
                        action({ action: "followup_done", taskId: f.id })
                      }
                    >
                      {t("Mark done", "पूरा भयो")}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
      {tab === "quotation" && (
        <>
          <StaffQuoteEditor
            key={`${r.id}:${r.quotation?.version || 0}`}
            inquiry={r}
            onSaved={onSaved}
          />
          {r.quotation && (
            <div className="quote-tools">
              <a
                className="btn btn-outline"
                href={`/admin/quotes/${r.quotation.id}`}
                target="_blank"
                rel="noreferrer"
              >
                {t("Print / Save PDF", "प्रिन्ट / PDF सुरक्षित गर्नुहोस्")}
              </a>
              <button
                className="btn btn-outline"
                onClick={async () => {
                  try {
                    const data = await staffRequest(
                      `/api/staff/inquiries/${r.id}`,
                      { action: "share" },
                    );
                    setShare(`${location.origin}${data.path}`);
                  } catch (e) {
                    setError(
                      e instanceof Error ? e.message : "Unable to share.",
                    );
                  }
                }}
              >
                {t("Create private sharing link", "गोप्य साझेदारी लिंक बनाउनुहोस्")}
              </button>
              <button
                className="text-link"
                onClick={() =>
                  navigator.clipboard
                    .writeText(
                      `${r.quotation!.reference}\n${r.quotation!.items.map((i) => `${i.name}: ${i.quantity} ${i.unit} × NPR ${i.price}`).join("\n")}\nTotal: NPR ${r.quotation!.total}\nValid until: ${r.quotation!.valid_until}\n${r.quotation!.terms}`,
                    )
                    .catch(() =>
                      setError(
                        t(
                          "Clipboard unavailable. Use the print view to select the quotation text.",
                          "प्रतिलिपि सुविधा खुलेन। प्रिन्ट पृष्ठबाट विवरण छान्नुहोस्।",
                        ),
                      ),
                    )
                }
              >
                {t("Copy quotation summary", "प्रस्तावको सार प्रतिलिपि गर्नुहोस्")}
              </button>
              {share && (
                <div className="share-result">
                  <input
                    aria-label={t("Private quotation link", "गोप्य प्रस्ताव लिंक")}
                    readOnly
                    value={share}
                    onFocus={(e) => e.target.select()}
                  />
                  <p>
                    {t(
                      "Anyone with this link can view the quotation. Creating a new link or revising the quotation revokes the old link.",
                      "यो लिंक हुनेले प्रस्ताव हेर्न सक्छन्। नयाँ लिंक वा प्रस्ताव संशोधनले पुरानो लिंक बन्द गर्छ।",
                    )}
                  </p>
                </div>
              )}
              <h3>{t("Revision history", "संशोधन इतिहास")}</h3>
              {r.quotation.revisions.map((v) => (
                <p key={v.version}>
                  {t("Revision", "संशोधन")} {v.version} ·{" "}
                  {new Date(v.created_at).toLocaleString(
                    language === "ne" ? "ne-NP" : "en-NP",
                  )}
                </p>
              ))}
            </div>
          )}
        </>
      )}
      {tab === "costs" && owner && (
        <PrivateCosts inquiryId={r.id} hasQuote={!!r.quotation} />
      )}
    </section>
  );
}
function PrivateCosts({
  inquiryId,
  hasQuote,
}: {
  inquiryId: string;
  hasQuote: boolean;
}) {
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [costs, setCosts] = useState<CostRecord | null>(null),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  useEffect(() => {
    if (hasQuote)
      staffRequest(`/api/staff/inquiries/${inquiryId}`)
        .then((v) => setCosts(v.costs))
        .catch((e) => setError(e.message));
  }, [inquiryId, hasQuote]);
  if (!hasQuote)
    return (
      <p>
        {t(
          "Save a quotation before entering its costs.",
          "लागत लेख्नुअघि मूल्य प्रस्ताव सुरक्षित गर्नुहोस्।",
        )}
      </p>
    );
  return (
    <form
      className="business-form private-costs"
      key={JSON.stringify(costs)}
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        const f = new FormData(e.currentTarget);
        try {
          await staffRequest(`/api/staff/inquiries/${inquiryId}`, {
            action: "costs",
            purchase: Number(f.get("purchase")),
            transport: Number(f.get("transport")),
            handling: Number(f.get("handling")),
            other: Number(f.get("other")),
            threshold: Number(f.get("threshold")),
            paymentStatus: f.get("paymentStatus"),
          });
          const updated = await staffRequest(
            `/api/staff/inquiries/${inquiryId}`,
          );
          setCosts(updated.costs);
          setSaved(true);
        } catch (e) {
          setError(e instanceof Error ? e.message : "Unable to save costs.");
        }
      }}
    >
      <h3>
        {t(
          "Owner-only contribution estimate",
          "मालिकले मात्र हेर्ने योगदानको अनुमान",
        )}
      </h3>
      <p>
        {t(
          "These figures are excluded from customer quotations and staff accounts. Contribution excludes the recorded tax amount; confirm treatment of taxes with your accountant.",
          "यी विवरण ग्राहकको प्रस्ताव र कर्मचारी खातामा देखिँदैनन्। लेखिएको कर घटाएर योगदान निकालिन्छ; करको हिसाब लेखापालसँग पुष्टि गर्नुहोस्।",
        )}
      </p>
      <div className="form-grid">
        {[
          ["purchase", t("Material purchase costs", "सामग्री खरिद लागत")],
          ["transport", t("Actual transport cost", "वास्तविक ढुवानी लागत")],
          ["handling", t("Handling costs", "सामान चलाउने लागत")],
          ["other", t("Other variable costs", "अन्य लागत")],
          [
            "threshold",
            t("Contribution warning below NPR", "यो रकमभन्दा कम भए चेतावनी"),
          ],
        ].map(([key, label]) => (
          <label className="field" key={key}>
            {label}
            <input
              name={key}
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={costs?.[key as keyof CostRecord] ?? 0}
            />
          </label>
        ))}
      </div>
      <label className="field">
        {t("Payment collection", "भुक्तानी सङ्कलन")}
        <select
          name="paymentStatus"
          defaultValue={costs?.payment_status || "unpaid"}
        >
          <option value="unpaid">{t("Unpaid", "भुक्तानी भएको छैन")}</option>
          <option value="partial">
            {t("Partially paid", "केही भुक्तानी भयो")}
          </option>
          <option value="paid">{t("Paid", "भुक्तानी भयो")}</option>
        </select>
      </label>
      {costs && (
        <p
          className={
            costs.estimated_contribution < costs.threshold
              ? "form-error"
              : "notice"
          }
        >
          {t("Estimated contribution", "अनुमानित योगदान")}: NPR{" "}
          {Number(costs.estimated_contribution).toFixed(2)}
          {costs.estimated_contribution < costs.threshold &&
            ` · ${t("Below your warning threshold", "चेतावनी सीमाभन्दा कम")}`}
        </p>
      )}
      <p className="fine-print">
        {t(
          "An estimate, not final realized profit. Collection status does not prove that all expenses are settled.",
          "यो अनुमान हो, अन्तिम नाफा होइन। भुक्तानीको अवस्थाले सबै खर्च चुक्ता भएको जनाउँदैन।",
        )}
      </p>
      <button className="btn">
        {t("Save private costs", "गोप्य लागत सुरक्षित गर्नुहोस्")}
      </button>
      {saved && <p role="status">{t("Costs saved.", "लागत सुरक्षित भयो।")}</p>}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
    </form>
  );
}
