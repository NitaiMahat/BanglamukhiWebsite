"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "@/components/site-link";
import { CheckCircle2, FileImage, Phone } from "lucide-react";
import { useTranslation } from "@/lib/use-translation";
import {
  attributionFrom,
  customerTypes,
  type Attribution,
  type MaterialItem,
} from "@/lib/business-domain";
import { useBusiness } from "./business-provider";
import { MAX_FILES, MAX_REQUEST_BYTES } from "@/lib/upload-validation";

export function InquiryForm({
  items = [],
  kind = "general",
  requirements = "",
  onRequirementsChange,
  onSuccess,
}: {
  items?: MaterialItem[];
  kind?: string;
  requirements?: string;
  onRequirementsChange?: (v: string) => void;
  onSuccess?: () => void;
}) {
  const business = useBusiness();
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [connected, setConnected] = useState<boolean | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [receipt, setReceipt] = useState<{
      reference: string;
      token: string;
    } | null>(null);
  const key = useRef<string | null>(null),
    sending = useRef(false),
    attribution = useRef<Attribution>({
      source: "unknown",
      medium: "",
      campaign: "",
    });
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/inquiries", { signal: controller.signal })
      .then((r) => r.json())
      .then((v) => setConnected(v.configured === true))
      .catch(() => setConnected(false));
    try {
      const saved = sessionStorage.getItem("be-acquisition");
      attribution.current = saved
        ? JSON.parse(saved)
        : attributionFrom(location.href, document.referrer);
    } catch {
      attribution.current = attributionFrom(location.href, document.referrer);
    }
    return () => controller.abort();
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      const files = form
        .getAll("attachments")
        .filter((f): f is File => f instanceof File && f.size > 0);
      if (
        files.length > MAX_FILES ||
        files.reduce((s, f) => s + f.size, 0) > MAX_REQUEST_BYTES - 20000
      )
        throw new Error(
          t(
            "Use up to 3 files, with a combined size below 4 MB.",
            "बढीमा ३ फाइल राख्नुहोस्। सबैको आकार जोड्दा ४ MB भन्दा कम हुनुपर्छ।",
          ),
        );
      if (!key.current) key.current = crypto.randomUUID();
      form.set("idempotencyKey", key.current);
      form.set(
        "data",
        JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          kind: files.length ? "attachment" : kind,
          preferredContact: form.get("preferredContact"),
          customerType: form.get("customerType"),
          requirements: form.get("requirements") || "",
          location: form.get("location") || "",
          purchaseDate: form.get("purchaseDate") || "",
          delivery: form.get("delivery") || "",
          notes: form.get("notes") || "",
          consent: form.get("consent") === "on",
          marketingConsent: false,
          items,
          attribution: attribution.current,
        }),
      );
      const response = await fetch("/api/inquiries", {
        method: "POST",
        body: form,
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error ||
            t(
              "Unable to submit. Please retry or call the shop.",
              "पठाउन सकिएन। फेरि प्रयास गर्नुहोस् वा पसलमा फोन गर्नुहोस्।",
            ),
        );
      if (
        typeof result.reference !== "string" ||
        typeof result.token !== "string" ||
        !/^[a-f0-9]{64}$/.test(result.token)
      )
        throw new Error(
          t(
            "The server did not confirm a saved request. Please retry or call the shop.",
            "सर्भरले अनुरोध सुरक्षित भएको पुष्टि गरेन। फेरि प्रयास गर्नुहोस् वा पसलमा फोन गर्नुहोस्।",
          ),
        );
      setReceipt(result);
      onSuccess?.();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t(
              "Connection failed. Retry using this form.",
              "सम्पर्क हुन सकेन। यही फारामबाट फेरि प्रयास गर्नुहोस्।",
            ),
      );
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  if (receipt)
    return (
      <div className="request-success" role="status">
        <CheckCircle2 size={38} />
        <h2>
          {t("Your request reached the shop.", "तपाईंको अनुरोध पसलमा प्राप्त भयो।")}
        </h2>
        <p>
          {t("Inquiry reference", "अनुरोध नम्बर")}:{" "}
          <strong>{receipt.reference}</strong>
        </p>
        <p>
          {t(
            "Keep this private access code to check your request. Do not share it publicly.",
            "अनुरोधको अवस्था हेर्न यो गोप्य कोड सुरक्षित राख्नुहोस्। सार्वजनिक रूपमा नदिनुहोस्।",
          )}
        </p>
        <code className="receipt-code">{receipt.token}</code>
        <button
          className="btn btn-outline"
          onClick={() =>
            navigator.clipboard
              .writeText(`${receipt.reference}\n${receipt.token}`)
              .catch(() =>
                setError(
                  t(
                    "Select and copy the reference and code above.",
                    "माथिको नम्बर र कोड छानेर प्रतिलिपि गर्नुहोस्।",
                  ),
                ),
              )
          }
        >
          {t("Copy reference and code", "नम्बर र कोड प्रतिलिपि गर्नुहोस्")}
        </button>
        <Link className="text-link" href="/requests">
          {t("Check request status", "अनुरोधको अवस्था हेर्नुहोस्")}
        </Link>
        <p>
          {t(
            "This is a request for a quotation. Stock, final pricing and delivery require confirmation.",
            "यो मूल्य प्रस्तावको अनुरोध हो। मौज्दात, अन्तिम मूल्य र डेलिभरी पुष्टि गर्नुपर्छ।",
          )}
        </p>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  return (
    <form className="business-form inquiry-form" onSubmit={submit}>
      <div className="form-section-title">
        <FileImage size={23} />
        <div>
          <h2>{t("Send your requirements", "आफ्नो आवश्यकता पठाउनुहोस्")}</h2>
          <p>
            {t(
              "No account needed. A photo or a few words is enough to get started.",
              "खाता आवश्यक छैन। फोटो वा छोटो विवरणबाट सुरु गर्न सकिन्छ।",
            )}
          </p>
        </div>
      </div>
      {connected === false && (
        <div className="connection-notice" role="status">
          <strong>
            {t(
              "Online requests are not connected yet.",
              "अनलाइन अनुरोध सेवा अझै जोडिएको छैन।",
            )}
          </strong>
          <p>
            {t(
              "Your list can be prepared here. Please call the shop to discuss it.",
              "यहाँ सूची तयार गर्न सक्नुहुन्छ। त्यसबारे कुरा गर्न पसलमा फोन गर्नुहोस्।",
            )}
          </p>
          <a className="text-link" href={`tel:${business.phone}`}>
            <Phone size={16} />
            {business.phone}
          </a>
        </div>
      )}
      <label className="field">
        {t("What materials do you need?", "कुन सामग्री चाहिन्छ?")}
        <textarea
          name="requirements"
          rows={4}
          maxLength={6000}
          {...(onRequirementsChange
            ? {
                value: requirements,
                onChange: (e) => onRequirementsChange(e.target.value),
              }
            : { defaultValue: requirements })}
          placeholder={t(
            "Names, sizes or what you are building. It is fine if you are unsure.",
            "नाम, साइज वा तपाईंले बनाउँदै गरेको काम लेख्नुहोस्। थाहा नभए पनि हुन्छ।",
          )}
        />
      </label>
      <label className="upload-zone field">
        {t(
          "Attach a handwritten list, photo or BOQ",
          "हातले लेखेको सूची, फोटो वा BOQ राख्नुहोस्",
        )}
        <input
          name="attachments"
          type="file"
          multiple
          accept="image/jpeg,image/png,application/pdf"
        />
        <span className="fine-print">
          {t(
            "JPG, PNG or PDF. Up to 3 files; 3 MB each, under 4 MB combined. Private staff access.",
            "JPG, PNG वा PDF। बढीमा ३ फाइल; प्रत्येक ३ MB, जम्मा ४ MB भन्दा कम। कर्मचारीले मात्र हेर्न सक्छन्।",
          )}
        </span>
      </label>
      <div className="form-grid">
        <label className="field">
          {t("Your name", "तपाईंको नाम")}
          <input
            name="name"
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
          />
        </label>
        <label className="field">
          {t("Phone number", "फोन नम्बर")}
          <input
            name="phone"
            required
            type="tel"
            maxLength={25}
            autoComplete="tel"
            inputMode="tel"
          />
        </label>
      </div>
      <div className="form-grid">
        <label className="field">
          {t("Contact me by", "सम्पर्क गर्ने माध्यम")}
          <select name="preferredContact">
            <option value="phone">{t("Phone call", "फोन")}</option>
            {business.whatsapp && <option value="whatsapp">WhatsApp</option>}
          </select>
        </label>
        <label className="field">
          {t("I am a… (optional)", "म… (वैकल्पिक)")}
          <select
            name="customerType"
            defaultValue={kind === "contractor" ? "contractor" : "other"}
          >
            {customerTypes.map((v, i) => (
              <option key={v} value={v}>
                {t(
                  v,
                  [
                    "घरधनी",
                    "ठेकेदार",
                    "निर्माणकर्ता",
                    "डकर्मी",
                    "प्लम्बर",
                    "खुद्रा ग्राहक",
                    "अन्य",
                  ][i],
                )}
              </option>
            ))}
          </select>
        </label>
      </div>
      <details className="request-options">
        <summary>
          {t(
            "Project and delivery details (optional)",
            "निर्माणस्थल र डेलिभरी विवरण (वैकल्पिक)",
          )}
        </summary>
        <label className="field">
          {t("Project location", "निर्माणस्थल")}
          <input name="location" maxLength={250} />
        </label>
        <label className="field">
          {t("Expected purchase date", "किन्ने अनुमानित मिति")}
          <input name="purchaseDate" type="date" />
        </label>
        <label className="field">
          {t("Delivery requirements", "डेलिभरीको आवश्यकता")}
          <input name="delivery" maxLength={500} />
        </label>
        <label className="field">
          {t("Additional notes", "थप टिप्पणी")}
          <textarea name="notes" maxLength={2000} />
        </label>
      </details>
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="check-label consent-label">
        <input type="checkbox" name="consent" required />
        <span>
          {t(
            "I agree that the shop may store my request and contact me about it.",
            "पसलले मेरो अनुरोध सुरक्षित राख्न र यसबारे मलाई सम्पर्क गर्न सहमत छु।",
          )}{" "}
          <Link href="/privacy">{t("Privacy details", "गोपनीयता विवरण")}</Link>
        </span>
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="btn full"
        type="submit"
        disabled={busy || connected !== true}
      >
        {busy
          ? t("Sending…", "पठाउँदै…")
          : t("Request a quotation", "मूल्य प्रस्ताव माग्नुहोस्")}
      </button>
      <p className="fine-print">
        {t(
          "No payment or purchase commitment. We will discuss availability and pricing with you.",
          "भुक्तानी वा खरिदको प्रतिबद्धता होइन। उपलब्धता र मूल्यबारे तपाईंसँग छलफल गरिनेछ।",
        )}
      </p>
    </form>
  );
}
