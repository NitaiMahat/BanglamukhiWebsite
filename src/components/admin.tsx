"use client";
import pageMessages from "@/lib/translations/admin.json";
import { registerTranslations } from "@/lib/i18n";
registerTranslations(pageMessages);
import { useTranslation } from "@/lib/use-translation";

import { useState, type FormEvent } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  LockKeyhole,
  Check,
  X,
  LogOut,
  AlertTriangle,
} from "lucide-react";
import {
  useStore,
  saveProduct,
  deleteProduct,
  saveQuote,
  notify,
} from "@/lib/store";

import { categories } from "@/lib/products";
import type { Product, Margin, Quotation } from "@/lib/types";
import { transitionQuote, sellingUnits } from "@/lib/commerce";
import { Modal, Empty } from "./ui";
import { localizeNotes, matchesSearch } from "@/lib/i18n";
import { useDocumentMetadata } from "@/lib/use-document-metadata";
const tabs = [
  "Overview",
  "Products",
  "Offers",
  "Quotations",
  "Customers",
  "Credit & payments",
];
type Inquiry = {
  id: string;
  name: string;
  phone: string;
  message: string;
  date: string;
};
async function pricingRequest(body: object) {
  const res = await fetch("/api/admin/pricing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not save pricing.");
  return data;
}
export function Admin() {
  useDocumentMetadata("Demo administration");
  const { tr, money, dateTime } = useTranslation();
  const { products, quotes } = useStore();
  const [access, setAccess] = useState(false),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("Overview"),
    [q, setQ] = useState(""),
    [margins, setMargins] = useState<Record<string, Margin>>({}),
    [editing, setEditing] = useState<Product | null>(null),
    [adding, setAdding] = useState(false),
    [removing, setRemoving] = useState<Product | null>(null),
    [error, setError] = useState(""),
    [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [draft, setDraft] = useState<
    Partial<Record<"name" | "brand" | "variants" | "description", string>>
  >({});
  const enter = async () => {
    setBusy(true);
    setError("");
    try {
      const session = await fetch("/api/admin/session", { method: "POST" });
      if (!session.ok) throw new Error("Could not enter the demo session.");
      const res = await fetch("/api/admin/pricing");
      if (!res.ok) throw new Error("Unable to load demo margin configuration.");
      setMargins(await res.json());
      setAccess(true);
      try {
        const raw = JSON.parse(
          localStorage.getItem("bangalamukhi-inquiries-v1") || "[]",
        );
        if (Array.isArray(raw)) setInquiries(raw);
      } catch {
        setInquiries([]);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const respond = async (
    quote: Quotation,
    action: "accept" | "reject" | "counter",
    counter?: number,
  ) => {
    setBusy(true);
    try {
      if (action !== "reject") {
        const total = action === "counter" ? counter : quote.offeredTotal;
        await pricingRequest({ action: "validate", items: quote.items, total });
      }
      saveQuote(transitionQuote(quote, action, counter));
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  async function submitProduct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    const original = (value: FormDataEntryValue | null, previous?: string) => {
      const text = String(value || "").trim();
      return previous && text === tr(previous) ? previous : text;
    };
    const name = original(data.get("name"), editing?.name),
      brand = original(data.get("brand"), editing?.brand || "General"),
      category = String(data.get("category")),
      price = Number(data.get("price")),
      stock = Number(data.get("stock")),
      cost = Number(data.get("cost")),
      minimum = Number(data.get("minimum")),
      unit = String(data.get("unit")),
      variants = original(
        data.get("variants"),
        editing?.variants.join(", ") || "Standard",
      )
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    if (
      name.length < 3 ||
      brand.length < 2 ||
      !variants.length ||
      !Number.isFinite(price) ||
      price <= 0 ||
      stock < 0 ||
      !Number.isInteger(stock) ||
      minimum > price
    ) {
      setError(
        "Enter a name, brand, variants, positive price, whole stock count, and a minimum no higher than the list price.",
      );
      return;
    }
    setBusy(true);
    try {
      const id = editing?.id || `custom-${crypto.randomUUID().slice(0, 8)}`;
      await pricingRequest({ id, cost, minimum });
      const p: Product = {
        ...(editing || {}),
        id,
        slug:
          editing?.slug ||
          `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${id}`,
        name,
        brand,
        category,
        price,
        unit,
        variants,
        stock,
        updated: new Date().toLocaleDateString("en-CA", {
          timeZone: "Asia/Kathmandu",
        }),
        image: categories.find((c) => c.slug === category)!.image,
        description:
          original(data.get("description"), editing?.description) ||
          `${name}. Request a quotation for your project. Demo product.`,
        specifications: {
          Brand: brand,
          "Selling unit": unit,
          "Size / variant": variants.join(", "),
          "Specification note": "Demo specification; confirm with supplier",
        },
      };
      saveProduct(p);
      setMargins({ ...margins, [id]: { cost, minimum } });
      setEditing(null);
      setAdding(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const low = products.filter((p) => p.stock < 20),
    pending = quotes.filter((p) => p.status === "pending"),
    confirmed = quotes.filter((p) => p.status === "confirmed");
  if (!access)
    return (
      <div className="container">
        <div className="admin-gate">
          <LockKeyhole size={35} />
          <span className="eyebrow" style={{ marginTop: 20 }}>
            {tr("DEMO ADMINISTRATION")}
          </span>
          <h2>{tr("A look behind the counter.")}</h2>
          <p>
            {tr(
              "Explore catalog management, customer offers, quotations and credit records using sample data. This dashboard is intentionally accessible for demonstration and is not protected by real authentication.",
            )}
          </p>
          <p>
            {tr(
              "Customer records are local to this browser. Margin rules are checked on the server using sample costs. Never enter confidential business or real customer data.",
            )}
          </p>
          {error && (
            <p className="form-error" role="alert">
              {tr(error)}
            </p>
          )}
          <button className="btn full" disabled={busy} onClick={enter}>
            {tr(busy ? "Opening demo…" : "Enter demo dashboard")}
          </button>
        </div>
      </div>
    );
  return (
    <div className="container">
      <div className="admin-top">
        <div>
          <span className="eyebrow">{tr("BANGALAMUKHI ENTERPRISES")}</span>
          <h1>{tr("Business dashboard")}</h1>
          <p>{tr("Welcome, Rabi. Here’s your demo business at a glance.")}</p>
        </div>
        <button
          className="btn btn-outline"
          onClick={async () => {
            await fetch("/api/admin/session", { method: "DELETE" });
            setAccess(false);
            setMargins({});
          }}
        >
          <LogOut size={16} />
          {tr("Exit demo")}
        </button>
      </div>
      <div
        className="admin-tabs"
        role="tablist"
        aria-label={tr("Dashboard sections")}
      >
        {tabs.map((t, index) => (
          <button
            key={t}
            role="tab"
            id={`admin-tab-${index}`}
            tabIndex={tab === t ? 0 : -1}
            aria-controls="admin-content"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            onKeyDown={(e) => {
              const delta =
                e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!delta && !["Home", "End"].includes(e.key)) return;
              e.preventDefault();
              const next =
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? tabs.length - 1
                    : (index + delta + tabs.length) % tabs.length;
              setTab(tabs[next]);
              document.getElementById(`admin-tab-${next}`)?.focus();
            }}
          >
            {tr(t)}
            {tr(t === "Offers" && pending.length ? ` (${pending.length})` : "")}
          </button>
        ))}
      </div>
      <div
        id="admin-content"
        role="tabpanel"
        aria-labelledby={`admin-tab-${tabs.indexOf(tab)}`}
      >
        {tab === "Overview" && (
          <>
            <div className="admin-stats">
              {[
                [
                  "Sample monthly sales",
                  money(2485000),
                  "Illustrative sales, not live revenue",
                ],
                [
                  "Pending offers",
                  String(pending.length),
                  "Submitted in this browser",
                ],
                [
                  "Confirmed quotations",
                  String(confirmed.length),
                  "Demo accepted offers",
                ],
                ["Outstanding credit", money(185000), "Sample staged payments"],
              ].map(([label, val, note]) => (
                <div className="stat-card" key={label}>
                  <span>{tr(label)}</span>
                  <strong>{tr(val)}</strong>
                  <small>{tr(note)}</small>
                </div>
              ))}
            </div>
            <div className="admin-columns">
              <div className="admin-panel">
                <h2>{tr("Sample sales overview")}</h2>
                <p className="fine-print">
                  {tr("Illustrative monthly sales in NPR thousands")}
                </p>
                <div
                  className="admin-chart"
                  role="img"
                  aria-label={tr(
                    "Sample monthly sales: June 1450 thousand, July 1820 thousand, August 1640 thousand, September 2250 thousand, October 2100 thousand, November 2485 thousand",
                  )}
                >
                  {[
                    ["Jun", 1450],
                    ["Jul", 1820],
                    ["Aug", 1640],
                    ["Sep", 2250],
                    ["Oct", 2100],
                    ["Nov", 2485],
                  ].map(([month, value]) => (
                    <div className="chart-bar" key={month}>
                      <strong>
                        {tr(Number(value).toLocaleString())}
                        {tr("k")}
                      </strong>
                      <i style={{ height: `${Number(value) / 28}%` }} />
                      <span>{tr(month)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-panel">
                <h2>{tr("Inventory attention")}</h2>
                {low.slice(0, 5).map((p) => (
                  <div className="admin-list-row" key={p.id}>
                    <span>
                      {tr(p.name)}
                      <small>{tr(p.brand)}</small>
                    </span>
                    <strong className={p.stock ? "" : "danger"}>
                      {tr(p.stock)} {tr(p.unit)}
                    </strong>
                  </div>
                ))}
                <button
                  className="text-link"
                  style={{ marginTop: 18 }}
                  onClick={() => setTab("Products")}
                >
                  {tr("Manage inventory")}
                </button>
              </div>
            </div>
            <div className="admin-panel">
              <h2>{tr("Recent transactions · sample records")}</h2>
              {[
                ["TX-1042", "Thaiba Home Build", "Steel supply · paid", 98000],
                [
                  "TX-1041",
                  "Godawari Builders",
                  "Cement supply · staged payment",
                  156000,
                ],
                [
                  "TX-1040",
                  "Local Renovation Project",
                  "Plumbing materials · paid",
                  24500,
                ],
              ].map(([id, name, note, value]) => (
                <div className="admin-list-row" key={id}>
                  <span>
                    <strong>{tr(name)}</strong>
                    <small>
                      {tr(id)} · {tr(note)}
                    </small>
                  </span>
                  <strong>{tr(money(Number(value)))}</strong>
                </div>
              ))}
            </div>
          </>
        )}
        {tab === "Products" && (
          <>
            <div className="admin-private-note">
              <LockKeyhole
                size={14}
                style={{ display: "inline", marginRight: 5 }}
              />
              {tr(
                "Purchase cost and minimum prices are demo admin fields. The server checks minimums before accepting or countering. These sample rules reset when the server restarts.",
              )}
            </div>
            <div className="admin-toolbar">
              <div className="catalog-search">
                <input
                  aria-label={tr("Search admin products")}
                  placeholder={tr("Search name, brand or category…")}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <button
                className="btn"
                onClick={() => {
                  setAdding(true);
                  setEditing(null);
                  setDraft({});
                  setError("");
                }}
              >
                <Plus size={17} />
                {tr("Add product")}
              </button>
            </div>
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{tr("Product")}</th>
                    <th>{tr("List price")}</th>
                    <th>{tr("Purchase cost")}</th>
                    <th>{tr("Minimum price")}</th>
                    <th>{tr("Stock")}</th>
                    <th>{tr("Manage")}</th>
                  </tr>
                </thead>
                <tbody>
                  {products
                    .filter((p) =>
                      matchesSearch(
                        `${p.name} ${tr(p.name)} ${p.brand} ${tr(p.brand)} ${p.category} ${tr(categories.find((c) => c.slug === p.category)?.name)}`,
                        q,
                      ),
                    )
                    .map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{tr(p.name)}</strong>
                          <small>
                            {tr(p.brand)} ·{" "}
                            {tr(
                              categories.find((c) => c.slug === p.category)
                                ?.name || p.category,
                            )}
                          </small>
                        </td>
                        <td>
                          {tr(money(p.price))} / {tr(p.unit)}
                        </td>
                        <td>
                          {tr(
                            margins[p.id]
                              ? money(margins[p.id].cost)
                              : "Configure",
                          )}
                        </td>
                        <td>
                          {tr(
                            margins[p.id]
                              ? money(margins[p.id].minimum)
                              : "Configure",
                          )}
                        </td>
                        <td>
                          <span
                            className={`status ${p.stock < 20 ? "status-pending" : "status-green"}`}
                          >
                            {tr(p.stock)} {tr(p.unit)}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              className="icon-btn"
                              aria-label={tr("Edit {v0}", { v0: p.name })}
                              onClick={() => {
                                setEditing(p);
                                setDraft({});
                                setError("");
                              }}
                            >
                              <Pencil size={17} />
                            </button>
                            <button
                              className="icon-btn danger"
                              aria-label={tr("Delete {v0}", { v0: p.name })}
                              onClick={() => setRemoving(p)}
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        {(tab === "Offers" || tab === "Quotations") && (
          <>
            <div className="admin-toolbar">
              <h2 style={{ fontSize: "1.4rem" }}>
                {tr(
                  tab === "Offers" ? "Customer negotiations" : "All quotations",
                )}
              </h2>
              <span className="fine-print">
                {tr(quotes.length)} {tr(" requests in this browser")}
              </span>
            </div>
            {quotes.length ? (
              <div className="admin-offer-list">
                {quotes
                  .filter(
                    (q) =>
                      tab === "Quotations" ||
                      q.status === "pending" ||
                      q.status === "countered",
                  )
                  .map((quote) => (
                    <AdminOffer
                      key={quote.id}
                      quote={quote}
                      margins={margins}
                      busy={busy}
                      onRespond={respond}
                    />
                  ))}
                {tab === "Offers" &&
                  !quotes.some((q) =>
                    ["pending", "countered"].includes(q.status),
                  ) && (
                    <Empty title={tr("All caught up.")}>
                      <p>
                        {tr(
                          "No pending negotiations. Create an offer from the storefront to try the workflow.",
                        )}
                      </p>
                    </Empty>
                  )}
              </div>
            ) : (
              <Empty title={tr("The conversation starts in the storefront.")}>
                <p>
                  {tr(
                    "Submit an offer or quotation request, then return here to review it.",
                  )}
                </p>
              </Empty>
            )}
          </>
        )}
        {tab === "Customers" && (
          <>
            <div className="admin-panel">
              <h2>{tr("Quotation customers · local demo records")}</h2>
              {quotes.length ? (
                quotes.map((q) => (
                  <div className="admin-list-row" key={q.id}>
                    <span>
                      <strong>{q.customer}</strong>
                      <small>
                        {q.phone} · {q.address}
                      </small>
                    </span>
                    <span>
                      {q.id}
                      <small>{tr(q.status)}</small>
                    </span>
                  </div>
                ))
              ) : (
                <p className="fine-print">
                  {tr(
                    "Customer records appear after a quotation is submitted in this browser.",
                  )}
                </p>
              )}
            </div>
            <div className="admin-panel">
              <h2>{tr("Contact inquiries")}</h2>
              {inquiries.length ? (
                inquiries.map((i) => (
                  <div className="admin-list-row" key={i.id}>
                    <span>
                      <strong>{i.name}</strong>
                      <small>
                        {i.phone} · {dateTime(i.date, true)}
                      </small>
                      <small>{i.message}</small>
                    </span>
                  </div>
                ))
              ) : (
                <p className="fine-print">
                  {tr(
                    "No local demo inquiries yet. Use the Contact form to add one.",
                  )}
                </p>
              )}
            </div>
          </>
        )}
        {tab === "Credit & payments" && (
          <>
            <p className="admin-private-note">
              <AlertTriangle
                size={15}
                style={{ display: "inline", marginRight: 5 }}
              />
              {tr(
                "Illustrative bookkeeping only. No lending, BNPL approval, interest, or payment processing. Amounts are not connected to real customers.",
              )}
            </p>
            <div className="credit-grid">
              {[
                {
                  name: "Godawari Builders · sample",
                  project: "Residential build, Godawari",
                  total: 300000,
                  paid: 180000,
                  stages: [
                    ["Advance · recorded paid", 90000],
                    ["Foundation · recorded paid", 90000],
                    ["Roof slab · outstanding", 120000],
                  ],
                },
                {
                  name: "Thaiba Home Project · sample",
                  project: "Home renovation, Thaiba",
                  total: 145000,
                  paid: 80000,
                  stages: [
                    ["Initial materials · recorded paid", 80000],
                    ["Final supply · outstanding", 65000],
                  ],
                },
              ].map((c) => (
                <article className="credit-card" key={c.name}>
                  <h3>{tr(c.name)}</h3>
                  <p>{tr(c.project)}</p>
                  <div className="credit-total">
                    {tr(money(c.total - c.paid))}
                    <span className="fine-print" style={{ display: "block" }}>
                      {tr("Outstanding demo balance")}
                    </span>
                  </div>
                  <p>
                    {tr("Total: ")}
                    {tr(money(c.total))} {tr(" · Paid: ")}
                    {tr(money(c.paid))}
                  </p>
                  {c.stages.map(([label, amount]) => (
                    <div className="payment-stage" key={label}>
                      <span>{tr(label)}</span>
                      <strong>{tr(money(Number(amount)))}</strong>
                    </div>
                  ))}
                </article>
              ))}
            </div>
          </>
        )}
      </div>
      <Modal
        open={adding || !!editing}
        onClose={() => {
          setAdding(false);
          setEditing(null);
        }}
        title={tr(editing ? "Edit product & pricing" : "Add a demo product")}
      >
        {(adding || editing) && (
          <form key={editing?.id || "new"} onSubmit={submitProduct}>
            <label className="field">
              {tr("Product name")}
              <input
                name="name"
                required
                minLength={3}
                maxLength={150}
                value={draft.name ?? tr(editing?.name)}
                onChange={(event) =>
                  setDraft({ ...draft, name: event.target.value })
                }
              />
            </label>
            <div className="form-grid">
              <label className="field">
                {tr("Brand")}
                <input
                  name="brand"
                  required
                  minLength={2}
                  maxLength={60}
                  value={draft.brand ?? tr(editing?.brand || "General")}
                  onChange={(event) =>
                    setDraft({ ...draft, brand: event.target.value })
                  }
                />
              </label>
              <label className="field">
                {tr("Category")}
                <select
                  name="category"
                  defaultValue={editing?.category || "hardware"}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {tr(c.name)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-grid">
              <label className="field">
                {tr("List price (NPR)")}
                <input
                  name="price"
                  type="number"
                  min=".01"
                  max="10000000"
                  step=".01"
                  required
                  defaultValue={editing?.price || 100}
                />
              </label>
              <label className="field">
                {tr("Selling unit")}
                <select name="unit" defaultValue={editing?.unit || "piece"}>
                  {sellingUnits.map((u) => (
                    <option key={u} value={u}>
                      {tr(u)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                {tr("Private purchase cost (NPR)")}
                <input
                  name="cost"
                  type="number"
                  min=".01"
                  step=".01"
                  required
                  defaultValue={
                    editing
                      ? margins[editing.id]?.cost || editing.price * 0.8
                      : 80
                  }
                />
              </label>
              <label className="field">
                {tr("Private minimum price (NPR)")}
                <input
                  name="minimum"
                  type="number"
                  min=".01"
                  step=".01"
                  required
                  defaultValue={
                    editing
                      ? margins[editing.id]?.minimum || editing.price * 0.92
                      : 92
                  }
                />
              </label>
            </div>
            <label className="field">
              {tr("Stock quantity")}
              <input
                name="stock"
                type="number"
                min="0"
                max="10000000"
                step="1"
                required
                defaultValue={editing?.stock ?? 100}
              />
            </label>
            <label className="field">
              {tr("Available variants (comma separated)")}
              <input
                name="variants"
                required
                maxLength={300}
                value={
                  draft.variants ??
                  tr(editing?.variants.join(", ") || "Standard")
                }
                onChange={(event) =>
                  setDraft({ ...draft, variants: event.target.value })
                }
              />
            </label>
            <label className="field">
              {tr("Description")}
              <textarea
                name="description"
                maxLength={1500}
                rows={3}
                value={draft.description ?? tr(editing?.description)}
                onChange={(event) =>
                  setDraft({ ...draft, description: event.target.value })
                }
              />
            </label>
            {error && (
              <p className="form-error" role="alert">
                {tr(error)}
              </p>
            )}
            <button className="btn full" disabled={busy} type="submit">
              {tr(busy ? "Saving…" : "Save product & pricing")}
            </button>
          </form>
        )}
      </Modal>
      <Modal
        open={!!removing}
        onClose={() => setRemoving(null)}
        title={tr("Remove demo product?")}
      >
        {removing && (
          <>
            <p>
              {tr(removing.name)}{" "}
              {tr(
                " will be removed from this browser’s catalog and basket. Existing quotation records will keep their original material details.",
              )}
            </p>
            <div className="quote-actions">
              <button
                className="btn"
                onClick={() => {
                  deleteProduct(removing.id);
                  setRemoving(null);
                }}
              >
                {tr("Remove product")}
              </button>
              <button
                className="btn btn-outline"
                onClick={() => setRemoving(null)}
              >
                {tr("Keep product")}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
function AdminOffer({
  quote: q,
  margins,
  busy,
  onRespond,
}: {
  quote: Quotation;
  margins: Record<string, Margin>;
  busy: boolean;
  onRespond: (
    q: Quotation,
    action: "accept" | "reject" | "counter",
    counter?: number,
  ) => void;
}) {
  const { tr, money, dateTime, language } = useTranslation();
  const [counter, setCounter] = useState(q.originalTotal);
  const floor = q.items.reduce(
    (s, l) => s + (margins[l.productId]?.minimum ?? l.price) * l.quantity,
    0,
  );
  return (
    <article className="admin-offer">
      <div className="admin-offer-head">
        <div>
          <h3>{q.id}</h3>
          <p>
            {q.customer} · {q.phone}
          </p>
          <p>
            {tr("Delivery: ")}
            {q.address}
          </p>
        </div>
        <span className={`status status-${q.status}`}>{tr(q.status)}</span>
      </div>
      <ul>
        {q.items.map((l, i) => (
          <li key={i}>
            {tr(l.name)} · {tr(l.variant)} · {tr(l.quantity)} {tr(l.unit)} ×{" "}
            {tr(money(l.price))}
          </li>
        ))}
      </ul>
      {q.kind === "price-request" && (
        <p className="notice">
          {tr(
            "Price request: the customer has not made a price offer. Review their list and confirm or suggest a price.",
          )}
          {tr(" ")}
          {tr(
            q.notes.includes("help me confirm")
              ? "They need help confirming sizes or quantities."
              : "",
          )}
        </p>
      )}
      <div className="quote-amounts">
        <div>
          <span>{tr("Listed total")}</span>
          <strong>{tr(money(q.originalTotal))}</strong>
        </div>
        <div>
          <span>
            {tr(
              q.kind === "price-request"
                ? "Sample requested estimate"
                : "Customer offer",
            )}
          </span>
          <strong>{tr(money(q.offeredTotal))}</strong>
        </div>
        <div>
          <span>{tr("Private minimum total")}</span>
          <strong>{tr(money(floor))}</strong>
        </div>
        {q.counterTotal !== undefined && (
          <div>
            <span>{tr("Counteroffer")}</span>
            <strong>{tr(money(q.counterTotal))}</strong>
          </div>
        )}
      </div>
      {q.notes && (
        <p>
          {tr("Notes: ")}
          {localizeNotes(q.notes, language)}
        </p>
      )}
      {q.attachment && (
        <p>
          {tr("BOQ attachment: ")}
          {q.attachment.name} {tr(" · metadata only")}
        </p>
      )}
      {q.offeredTotal < floor && q.status === "pending" && (
        <p className="admin-private-note">
          {tr(
            "Below configured minimum. Counter with a sustainable total or reject this offer.",
          )}
        </p>
      )}
      {q.status === "pending" && (
        <div className="quote-actions">
          <button
            className="btn"
            disabled={busy || q.offeredTotal < floor}
            onClick={() => onRespond(q, "accept")}
          >
            <Check size={16} />
            {tr("Accept offer")}
          </button>
          <button
            className="btn btn-outline"
            disabled={busy}
            onClick={() => onRespond(q, "reject")}
          >
            <X size={16} />
            {tr("Reject")}
          </button>
          <label className="field">
            {tr("Counter total (NPR)")}
            <input
              type="number"
              min={floor}
              max={q.originalTotal}
              step=".01"
              value={counter || ""}
              onChange={(e) => setCounter(+e.target.value)}
            />
          </label>
          <button
            className="btn btn-outline"
            disabled={
              busy ||
              counter < floor ||
              counter > q.originalTotal ||
              !Number.isFinite(counter)
            }
            onClick={() => onRespond(q, "counter", counter)}
          >
            {tr("Send counteroffer")}
          </button>
        </div>
      )}
      {q.status === "countered" && (
        <p className="notice">
          {tr(
            "Waiting for the customer. Return to “My quotations” in this browser to accept or reject the counteroffer.",
          )}
        </p>
      )}
      <details style={{ marginTop: 18, fontSize: ".74rem" }}>
        <summary style={{ cursor: "pointer" }}>
          {tr("Conversation history")}
        </summary>
        <ol className="history-timeline">
          {q.history.map((h, i) => (
            <li key={i}>
              {tr(h.message)}
              <small>{dateTime(h.at)}</small>
            </li>
          ))}
        </ol>
      </details>
    </article>
  );
}
