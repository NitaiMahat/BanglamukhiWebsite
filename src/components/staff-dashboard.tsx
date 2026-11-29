"use client";
import { useCallback, useEffect, useState } from "react";
import {
  ClipboardList,
  LogOut,
  RefreshCw,
  Phone,
  Plus,
  Search,
} from "lucide-react";
import { useTranslation } from "@/lib/use-translation";
import {
  inquiryStatuses,
  inquirySources,
  customerTypes,
} from "@/lib/business-domain";
import type { InquiryRecord } from "@/lib/business-records";
import { InquiryWorkspace, statusLabel } from "./staff-inquiry";
import { CustomerWorkspace } from "./staff-customers";
import { BusinessSettings } from "./staff-settings";
import { StaffCatalog } from "./staff-catalog";
import { GrowthTools } from "./growth-tools";
export async function staffRequest(
  path: string,
  body?: unknown,
  method = "POST",
) {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const result = await res.json();
  if (!res.ok)
    throw new Error(result.error || "Unable to complete this action.");
  return result;
}
type Staff = { user_id: string; name: string; role: string };
export function StaffDashboard({ configured }: { configured: boolean }) {
  const [asOf, setAsOf] = useState(() => Date.now());
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [staff, setStaff] = useState<Staff | null>(null),
    [loading, setLoading] = useState(configured),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [records, setRecords] = useState<InquiryRecord[]>([]),
    [tab, setTab] = useState("inquiries"),
    [selected, setSelected] = useState(""),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [manual, setManual] = useState(false),
    [notify, setNotify] = useState(false);
  const load = useCallback(async () => {
    const data = await staffRequest("/api/staff/inquiries");
    setRecords(data.inquiries);
    setAsOf(Date.now());
    setNotify(data.notificationConfigured);
  }, []);
  useEffect(() => {
    let active = true;
    staffRequest("/api/staff/session")
      .then(async (data) => {
        if (active) {
          setStaff(data.staff);
          await load();
        }
      })
      .catch(() => {
        /* The login form is the unauthenticated state. */
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [configured, load]);
  async function refresh() {
    setBusy(true);
    setError("");
    try {
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load inquiries.");
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <div className="container section" role="status">
        {t("Opening staff workspace…", "कर्मचारी कार्यक्षेत्र खोल्दै…")}
      </div>
    );
  if (!staff)
    return (
      <div className="container section staff-login-layout">
        <section>
          <span className="eyebrow">BANGALAMUKHI ENTERPRISES</span>
          <h1>{t("A simpler day at the shop.", "पसलको काम अझ सजिलो।")}</h1>
          <p>
            {t(
              "One place for new inquiries, quotations and the next customer to call.",
              "नयाँ अनुरोध, मूल्य प्रस्ताव र फोन गर्नुपर्ने ग्राहक—एउटै ठाउँमा।",
            )}
          </p>
          <ol className="staff-intro">
            <li>
              {t(
                "Receive material lists and photos",
                "सामग्री सूची र फोटो प्राप्त गर्नुहोस्",
              )}
            </li>
            <li>
              {t(
                "Prepare and share a clear quotation",
                "स्पष्ट मूल्य प्रस्ताव बनाउनुहोस् र पठाउनुहोस्",
              )}
            </li>
            <li>
              {t(
                "Follow up and record the result",
                "फलोअप गर्नुहोस् र नतिजा लेख्नुहोस्",
              )}
            </li>
          </ol>
        </section>
        <form
          className="business-form staff-login"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            setBusy(true);
            const f = new FormData(e.currentTarget);
            try {
              const data = await staffRequest("/api/staff/session", {
                email: f.get("email"),
                password: f.get("password"),
              });
              setStaff(data.staff);
              await load();
            } catch (e) {
              setError(e instanceof Error ? e.message : "Sign-in failed.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2>{t("Staff sign in", "कर्मचारी प्रवेश")}</h2>
          {!configured && (
            <div className="connection-notice">
              <strong>
                {t("Backend setup required", "ब्याकएन्ड जडान आवश्यक")}
              </strong>
              <p>
                {t(
                  "Supabase is not connected. No customer or sales records are shown. Follow DEPLOYMENT.md to connect the database and enable staff accounts.",
                  "Supabase जोडिएको छैन। ग्राहक वा बिक्रीको विवरण देखाइएको छैन। डेटाबेस जोड्न र कर्मचारी खाता खोल्न DEPLOYMENT.md हेर्नुहोस्।",
                )}
              </p>
            </div>
          )}
          <label className="field">
            {t("Staff email", "कर्मचारी इमेल")}
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label className="field">
            {t("Password", "पासवर्ड")}
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="btn full" disabled={!configured || busy}>
            {busy ? t("Signing in…", "प्रवेश गर्दै…") : t("Sign in", "प्रवेश गर्नुहोस्")}
          </button>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <p className="fine-print">
            {t(
              "Access is limited to enabled staff accounts. Customers do not need an account.",
              "सक्रिय कर्मचारी खाताले मात्र प्रवेश गर्न सक्छन्। ग्राहकलाई खाता आवश्यक छैन।",
            )}
          </p>
        </form>
      </div>
    );
  const won = records.filter(
    (r) => r.status === "won" || r.status === "completed",
  );
  const issued = records.filter(
    (r) => r.quotation && r.quotation.state !== "draft",
  );
  const due = records.flatMap((r) =>
    r.followups
      .filter((f) => !f.done && new Date(f.due_at).getTime() <= asOf)
      .map((f) => ({ ...f, inquiry: r })),
  );
  const current = records.find((r) => r.id === selected);
  const filtered = records.filter(
    (r) =>
      (!status || r.status === status) &&
      `${r.reference} ${r.customer.name} ${r.customer.phone || ""} ${r.requirements}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <div className="container section staff-workspace">
      <div className="workspace-heading">
        <div>
          <span className="eyebrow">
            {t("STAFF WORKSPACE", "कर्मचारी कार्यक्षेत्र")}
          </span>
          <h1>{t("Today at Bangalamukhi", "आज बंगलामुखीमा")}</h1>
          <p>
            {staff.name} · {staff.role}
          </p>
        </div>
        <div className="list-actions">
          <button className="btn btn-outline" disabled={busy} onClick={refresh}>
            <RefreshCw size={16} />
            {t("Refresh", "ताजा गर्नुहोस्")}
          </button>
          <button
            className="text-link"
            onClick={async () => {
              await staffRequest("/api/staff/session", {}, "DELETE");
              setStaff(null);
              setRecords([]);
              setSelected("");
            }}
          >
            <LogOut size={16} />
            {t("Sign out", "बाहिर निस्कनुहोस्")}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {!notify && (
        <p className="connection-notice">
          {t(
            "Notifications are not configured. Check this dashboard for incoming requests; pending alerts stay queued.",
            "सूचना सेवा जोडिएको छैन। नयाँ अनुरोध यहीँ हेर्नुहोस्; सूचनाहरू पङ्क्तिमा रहन्छन्।",
          )}
        </p>
      )}
      <div className="workspace-metrics">
        {[
          [
            t("New inquiries", "नयाँ अनुरोध"),
            records.filter((r) => r.status === "new").length,
          ],
          [t("Follow-ups due", "गर्नुपर्ने फलोअप"), due.length],
          [
            t("Quotes to follow up", "फलोअप गर्नुपर्ने प्रस्ताव"),
            records.filter((r) => ["quoted", "follow_up"].includes(r.status))
              .length,
          ],
          [t("Orders recorded", "लेखिएका अर्डर"), won.length],
        ].map(([label, value]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <nav
        className="workspace-tabs"
        aria-label={t("Workspace sections", "कार्यक्षेत्रका भागहरू")}
      >
        {[
          ["inquiries", t("Inquiries", "अनुरोध")],
          ["customers", t("Customers", "ग्राहक")],
          ["performance", t("Performance", "नतिजा")],
          ["marketing", t("Outreach tools", "प्रचार सामग्री")],
          ...(staff.role === "owner"
            ? [
                ["catalog", t("Catalog", "सामग्री सूची")],
                ["settings", t("Settings", "सेटिङ")],
              ]
            : []),
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              setTab(id);
              setSelected("");
            }}
            aria-current={tab === id ? "page" : undefined}
          >
            {label}
          </button>
        ))}
      </nav>
      {tab === "inquiries" &&
        (current ? (
          <InquiryWorkspace
            key={current.id}
            inquiry={current}
            owner={staff.role === "owner"}
            onBack={() => setSelected("")}
            onSaved={load}
          />
        ) : (
          <>
            <div className="workspace-toolbar">
              <label className="catalog-search">
                <Search size={17} />
                <input
                  aria-label={t("Search inquiries", "अनुरोध खोज्नुहोस्")}
                  placeholder={t(
                    "Name, phone or reference",
                    "नाम, फोन वा नम्बर",
                  )}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <select
                aria-label={t("Filter inquiry status", "अनुरोधको अवस्था छान्नुहोस्")}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">{t("All statuses", "सबै अवस्था")}</option>
                {inquiryStatuses.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel(s, language)}
                  </option>
                ))}
              </select>
              <button className="btn" onClick={() => setManual(!manual)}>
                <Plus size={17} />
                {t("Phone / walk-in inquiry", "फोन / पसलको अनुरोध")}
              </button>
            </div>
            {manual && (
              <ManualInquiry
                onDone={async () => {
                  setManual(false);
                  await load();
                }}
              />
            )}
            {!!due.length && (
              <section className="due-tasks">
                <h2>
                  {t("Call these customers next", "अब यी ग्राहकलाई फोन गर्नुहोस्")}
                </h2>
                {due.slice(0, 8).map((f) => (
                  <button key={f.id} onClick={() => setSelected(f.inquiry.id)}>
                    <strong>{f.inquiry.customer.name}</strong>
                    <span>
                      {new Date(f.due_at).toLocaleString(
                        language === "ne" ? "ne-NP" : "en-NP",
                      )}{" "}
                      · {f.note}
                    </span>
                  </button>
                ))}
              </section>
            )}
            <div className="inquiry-list">
              {filtered.map((r) => (
                <button
                  className="inquiry-list-row"
                  key={r.id}
                  onClick={() => setSelected(r.id)}
                >
                  <span>
                    <small>{r.reference}</small>
                    <strong>{r.customer.name}</strong>
                    <span>
                      {r.requirements ||
                        r.items.map((i) => i.name).join(", ") ||
                        t("Uploaded material list", "फाइलमा सामग्री सूची")}
                    </span>
                  </span>
                  <span>
                    <b className={`business-status status-${r.status}`}>
                      {statusLabel(r.status, language)}
                    </b>
                    <small>
                      {new Date(r.created_at).toLocaleDateString(
                        language === "ne" ? "ne-NP" : "en-NP",
                      )}
                    </small>
                  </span>
                </button>
              ))}
              {!filtered.length && (
                <div className="empty-list">
                  <ClipboardList size={32} />
                  <h2>{t("No inquiries yet", "अझै अनुरोध छैन")}</h2>
                  <p>
                    {t(
                      "Website requests and phone or shop inquiries will appear here.",
                      "वेबसाइट, फोन र पसलका अनुरोध यहाँ देखिन्छन्।",
                    )}
                  </p>
                </div>
              )}
            </div>
          </>
        ))}
      {tab === "customers" && <CustomerWorkspace inquiries={records} />}
      {tab === "performance" && (
        <section className="performance-panel">
          <h2>{t("From inquiry to order", "अनुरोधदेखि अर्डरसम्म")}</h2>
          <p>
            {t(
              "All figures below cover the latest 500 inquiries. Clicks are not calls or confirmed orders.",
              "तलका सबै तथ्याङ्क पछिल्ला ५०० अनुरोधका हुन्। क्लिक भनेको फोन वा पक्का अर्डर होइन।",
            )}
          </p>
          <div className="workspace-metrics">
            <div>
              <strong>{records.length}</strong>
              <span>{t("Inquiries", "अनुरोध")}</span>
            </div>
            <div>
              <strong>{issued.length}</strong>
              <span>{t("Quotations prepared", "बनाइएका प्रस्ताव")}</span>
            </div>
            <div>
              <strong>
                {issued.length
                  ? `${Math.round((won.length / issued.length) * 100)}%`
                  : "—"}
              </strong>
              <span>{t("Quote to order", "प्रस्तावबाट अर्डर")}</span>
            </div>
            <div>
              <strong>
                {
                  new Set(
                    won
                      .filter(
                        (r) =>
                          won.filter((x) => x.customer.id === r.customer.id)
                            .length > 1,
                      )
                      .map((r) => r.customer.id),
                  ).size
                }
              </strong>
              <span>{t("Repeat customers", "दोहोऱ्याएर किन्ने ग्राहक")}</span>
            </div>
          </div>
          <h3>{t("Inquiry sources", "अनुरोध आएका माध्यम")}</h3>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t("Source", "माध्यम")}</th>
                  <th>{t("Inquiries", "अनुरोध")}</th>
                  <th>{t("Orders", "अर्डर")}</th>
                </tr>
              </thead>
              <tbody>
                {inquirySources
                  .filter((s) => records.some((r) => r.source === s))
                  .map((s) => (
                    <tr key={s}>
                      <td>{s}</td>
                      <td>{records.filter((r) => r.source === s).length}</td>
                      <td>{won.filter((r) => r.source === s).length}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <h3>{t("Lost-order reasons", "अर्डर नआउनुको कारण")}</h3>
          {records
            .filter((r) => r.status === "lost")
            .map((r) => (
              <p key={r.id}>
                {r.reference}: {r.lost_reason}
              </p>
            ))}
          {!records.some((r) => r.status === "lost") && (
            <p>{t("No lost inquiries recorded.", "गुमेका अनुरोध लेखिएका छैनन्।")}</p>
          )}
          <h3>{t("Average first response", "पहिलो प्रतिक्रियाको औसत समय")}</h3>
          <p>
            {(() => {
              const timed = records.filter((r) => r.first_response_at);
              return timed.length
                ? `${Math.round(timed.reduce((s, r) => s + (Date.parse(r.first_response_at!) - Date.parse(r.created_at)) / 60000, 0) / timed.length)} ${t("minutes", "मिनेट")}`
                : t("No responses recorded yet.", "अझै प्रतिक्रिया लेखिएको छैन।");
            })()}
          </p>
        </section>
      )}
      {tab === "marketing" && <GrowthTools owner={staff.role === "owner"} />}
      {tab === "catalog" && staff.role === "owner" && <StaffCatalog />}
      {tab === "settings" && staff.role === "owner" && <BusinessSettings />}
      <p className="fine-print workspace-scope">
        {t(
          "Showing the latest 500 inquiries. Refresh to receive new requests. Staff sessions expire after up to one hour.",
          "पछिल्ला ५०० अनुरोध देखाइएको छ। नयाँ अनुरोध हेर्न ताजा गर्नुहोस्। कर्मचारी सत्र बढीमा एक घण्टामा सकिन्छ।",
        )}
      </p>
    </div>
  );
}
function ManualInquiry({ onDone }: { onDone: () => Promise<void> }) {
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [key] = useState(() => crypto.randomUUID());
  return (
    <form
      className="business-form manual-inquiry"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const f = new FormData(e.currentTarget);
        try {
          await staffRequest("/api/staff/inquiries", {
            idempotencyKey: key,
            name: f.get("name"),
            phone: f.get("phone"),
            requirements: f.get("requirements"),
            customerType: f.get("customerType"),
            kind: "general",
            attribution: { source: f.get("source") },
          });
          await onDone();
        } catch (e) {
          setError(e instanceof Error ? e.message : "Unable to save.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>
        <Phone size={20} />
        {t("Record a phone or shop inquiry", "फोन वा पसलको अनुरोध लेख्नुहोस्")}
      </h2>
      <div className="form-grid">
        <label className="field">
          {t("Customer name / identifier", "ग्राहकको नाम / परिचय")}
          <input name="name" required minLength={2} maxLength={120} />
        </label>
        <label className="field">
          {t("Phone (if available)", "फोन (भएमा)")}
          <input name="phone" type="tel" maxLength={25} />
        </label>
      </div>
      <label className="field">
        {t("Materials needed", "चाहिएको सामग्री")}
        <textarea name="requirements" required maxLength={6000} />
      </label>
      <div className="form-grid">
        <label className="field">
          {t("Source", "माध्यम")}
          <select name="source" defaultValue="shop">
            {inquirySources.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field">
          {t("Customer type", "ग्राहकको प्रकार")}
          <select name="customerType">
            {customerTypes.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <button className="btn" disabled={busy}>
        {t("Save inquiry", "अनुरोध सुरक्षित गर्नुहोस्")}
      </button>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
    </form>
  );
}
