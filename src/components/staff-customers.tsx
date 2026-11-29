"use client";
import { useEffect, useState } from "react";
import { useTranslation } from "@/lib/use-translation";
import { customerTypes } from "@/lib/business-domain";
import type { CustomerRecord, InquiryRecord } from "@/lib/business-records";
import { parseCustomerCSV } from "@/lib/customer-csv";
import { staffRequest } from "./staff-dashboard";
export function CustomerWorkspace({
  inquiries,
}: {
  inquiries: InquiryRecord[];
}) {
  const [asOf] = useState(() => Date.now());
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [selected, setSelected] = useState<CustomerRecord | null>(null),
    [adding, setAdding] = useState(false),
    [preview, setPreview] = useState<Record<string, unknown>[] | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function load() {
    const data = await staffRequest("/api/staff/customers");
    setCustomers(data.customers);
  }
  useEffect(() => {
    staffRequest("/api/staff/customers")
      .then((v) => setCustomers(v.customers))
      .catch((e) => setError(e.message));
  }, []);
  const rows = customers.filter((c) => {
    const history = inquiries.filter((r) => r.customer.id === c.id);
    const matches =
      filter === "all" ||
      filter === c.customer_type ||
      (filter === "former" && !c.active) ||
      (filter === "quiet" &&
        Date.parse(c.last_interaction) < asOf - 90 * 86400000) ||
      (filter === "pending" &&
        history.some((r) => ["quoted", "follow_up"].includes(r.status))) ||
      (filter === "followup" &&
        history.some((r) =>
          r.followups.some((f) => !f.done && Date.parse(f.due_at) <= asOf),
        )) ||
      (filter === "regular" &&
        history.filter((r) => ["won", "completed"].includes(r.status)).length >=
          2);
    return (
      matches &&
      `${c.name} ${c.phone || ""} ${c.location}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  });
  return (
    <section>
      <div className="workspace-heading">
        <div>
          <h2>{t("Customer relationships", "ग्राहक सम्बन्ध")}</h2>
          <p>
            {t(
              "Keep the next conversation in view. Importing never sends messages or grants marketing consent.",
              "अर्को कुराकानी सम्झनुहोस्। आयात गर्दा सन्देश पठाइँदैन वा प्रचारको सहमति दिइँदैन।",
            )}
          </p>
        </div>
        <button className="btn" onClick={() => setAdding(!adding)}>
          {t("Add existing customer", "पुरानो ग्राहक थप्नुहोस्")}
        </button>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {adding && (
        <form
          className="business-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const f = new FormData(e.currentTarget);
            try {
              await staffRequest(
                "/api/staff/customers",
                Object.fromEntries(f.entries()),
              );
              await load();
              setAdding(false);
            } catch (e) {
              setError(
                e instanceof Error ? e.message : "Unable to add customer.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="form-grid">
            <label className="field">
              {t("Name", "नाम")}
              <input name="name" required minLength={2} />
            </label>
            <label className="field">
              {t("Phone (optional)", "फोन (वैकल्पिक)")}
              <input name="phone" type="tel" />
            </label>
            <label className="field">
              {t("Customer type", "ग्राहकको प्रकार")}
              <select name="customer_type">
                {customerTypes.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label className="field">
              {t("Project location", "निर्माणस्थल")}
              <input name="location" />
            </label>
          </div>
          <label className="field">
            {t("Internal notes", "आन्तरिक टिप्पणी")}
            <textarea name="notes" />
          </label>
          <button className="btn" disabled={busy}>
            {t("Add customer", "ग्राहक थप्नुहोस्")}
          </button>
        </form>
      )}
      <div className="workspace-toolbar">
        <label className="field">
          {t("Search customers", "ग्राहक खोज्नुहोस्")}
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="field">
          {t("Filter", "छान्नुहोस्")}
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {[
              ["all", t("All customers", "सबै ग्राहक")],
              ["former", t("Former / inactive", "पुराना / निष्क्रिय")],
              [
                "quiet",
                t("No interaction for 90 days", "९० दिनदेखि सम्पर्क नभएका"),
              ],
              ["pending", t("Pending quotations", "बाँकी प्रस्ताव")],
              ["regular", t("Repeat customers", "दोहोऱ्याएर किन्ने")],
              ["followup", t("Follow-up due", "फलोअप गर्नुपर्ने")],
              ...customerTypes.map((v) => [v, v]),
            ].map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="customer-layout">
        <div className="customer-list">
          {rows.map((c) => (
            <button
              className="catalog-record"
              key={c.id}
              onClick={() => setSelected(c)}
            >
              <strong>{c.name}</strong>
              <span>
                {c.phone || t("No phone recorded", "फोन लेखिएको छैन")} ·{" "}
                {c.customer_type}
              </span>
              <small>
                {new Date(c.last_interaction).toLocaleDateString(
                  language === "ne" ? "ne-NP" : "en-NP",
                )}
              </small>
            </button>
          ))}
          {!rows.length && (
            <p>{t("No matching customers.", "मिल्ने ग्राहक छैनन्।")}</p>
          )}
        </div>
        {selected && (
          <div className="customer-profile" key={selected.id}>
            <form
              className="business-form"
              onSubmit={async (e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                setError("");
                try {
                  await staffRequest(
                    "/api/staff/customers",
                    {
                      id: selected.id,
                      name: f.get("name"),
                      notes: f.get("notes"),
                      active: f.get("active") === "on",
                      preferred_contact: f.get("preferredContact"),
                    },
                    "PATCH",
                  );
                  await load();
                  setMessage(t("Customer updated.", "ग्राहक अद्यावधिक भयो।"));
                } catch (e) {
                  setError(
                    e instanceof Error ? e.message : "Unable to update.",
                  );
                }
              }}
            >
              <h3>{selected.name}</h3>
              {selected.phone && (
                <a className="text-link" href={`tel:${selected.phone}`}>
                  {selected.phone}
                </a>
              )}
              <label className="field">
                {t("Name", "नाम")}
                <input name="name" required defaultValue={selected.name} />
              </label>
              <label className="field">
                {t("Relationship notes", "सम्बन्धबारे टिप्पणी")}
                <textarea
                  name="notes"
                  defaultValue={selected.notes}
                  maxLength={2000}
                />
              </label>
              <label className="field">
                {t("Preferred contact", "रुचाइएको सम्पर्क")}
                <select
                  name="preferredContact"
                  defaultValue={selected.preferred_contact}
                >
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
              </label>
              <label className="check-label">
                <input
                  type="checkbox"
                  name="active"
                  defaultChecked={selected.active}
                />
                {t("Active relationship", "सक्रिय सम्बन्ध")}
              </label>
              <p className="fine-print">
                {t("Marketing consent recorded", "प्रचारको सहमति लेखिएको")}:{" "}
                {selected.marketing_consent ? t("Yes", "छ") : t("No", "छैन")}
              </p>
              <button className="btn">
                {t("Save customer", "ग्राहक सुरक्षित गर्नुहोस्")}
              </button>
            </form>
            <h3>
              {t(
                "Recent inquiry and quotation history",
                "पछिल्ला अनुरोध र प्रस्ताव",
              )}
            </h3>
            {inquiries
              .filter((r) => r.customer.id === selected.id)
              .map((r) => (
                <p key={r.id}>
                  {r.reference} · {r.status}
                  <br />
                  {r.requirements}
                  <br />
                  {r.quotation?.reference}{" "}
                  {r.quotation ? `NPR ${r.quotation.total}` : ""}
                </p>
              ))}
            <p className="fine-print">
              {t(
                "History and repeat filters use the latest 500 inquiries. Customer list shows up to 1,000 profiles.",
                "इतिहास र दोहोरिएको खरिदका फिल्टर पछिल्ला ५०० अनुरोधमा आधारित छन्। सूचीमा बढीमा १,००० ग्राहक देखिन्छन्।",
              )}
            </p>
          </div>
        )}
      </div>
      <details className="csv-import">
        <summary>
          {t(
            "Import existing customers from CSV",
            "CSV बाट पुराना ग्राहक ल्याउनुहोस्",
          )}
        </summary>
        <p>
          {t(
            "Columns: name, phone, customer_type, location, notes. Up to 200 rows. Duplicate phone numbers are rejected for review. No messages are sent.",
            "स्तम्भ: name, phone, customer_type, location, notes। बढीमा २०० पङ्क्ति। दोहोरिएका फोन समीक्षा गर्न रोकिन्छन्। सन्देश पठाइँदैन।",
          )}
        </p>
        <input
          type="file"
          accept=".csv,text/csv"
          aria-label={t("Customer CSV file", "ग्राहकको CSV फाइल")}
          onChange={async (e) => {
            setError("");
            setPreview(null);
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              if (file.size > 200000)
                throw new Error("CSV must be below 200 KB.");
              const customers = parseCustomerCSV(await file.text());
              const result = await staffRequest("/api/staff/customers", {
                customers,
                preview: true,
              });
              setPreview(result.customers);
            } catch (e) {
              setError(
                e instanceof Error ? e.message : "Unable to preview import.",
              );
            }
          }}
        />
        {preview && (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((c, i) => (
                    <tr key={i}>
                      <td>{String(c.name)}</td>
                      <td>{String(c.phone || "")}</td>
                      <td>{String(c.customer_type)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              className="btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  await staffRequest("/api/staff/customers", {
                    customers: preview,
                  });
                  setPreview(null);
                  await load();
                  setMessage(
                    t(
                      "Customers imported. No messages were sent.",
                      "ग्राहक ल्याइयो। सन्देश पठाइएको छैन।",
                    ),
                  );
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Import failed.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {t("Import reviewed customers", "जाँचिएका ग्राहक ल्याउनुहोस्")} (
              {preview.length})
            </button>
          </>
        )}
      </details>
    </section>
  );
}
