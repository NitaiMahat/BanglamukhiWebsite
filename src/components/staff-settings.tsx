"use client";
import { useEffect, useState } from "react";
import { useTranslation } from "@/lib/use-translation";
import {
  defaultBusinessSettings,
  type PublicBusinessSettings,
} from "@/lib/business-settings";
import { staffRequest } from "./staff-dashboard";
export function BusinessSettings() {
  const { language } = useTranslation();
  const t = (en: string, ne: string) => (language === "ne" ? ne : en);
  const [settings, setSettings] = useState<PublicBusinessSettings | null>(null),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false),
    [notificationResult, setNotificationResult] = useState("");
  useEffect(() => {
    staffRequest("/api/staff/settings")
      .then((v) => setSettings(v.settings))
      .catch((e) => setError(e.message));
  }, []);
  const labels: Record<keyof PublicBusinessSettings, [string, string]> = {
    name: ["Business name", "व्यवसायको नाम"],
    nameNe: ["Nepali business name", "नेपाली नाम"],
    phone: ["Verified shop phone", "पुष्टि भएको फोन"],
    whatsapp: [
      "Verified WhatsApp number (if used)",
      "WhatsApp नम्बर (प्रयोग भएमा)",
    ],
    email: ["Business email", "व्यवसायको इमेल"],
    address: ["Verified shop address", "पुष्टि भएको ठेगाना"],
    hours: ["Verified opening hours", "पुष्टि भएको खुल्ने समय"],
    delivery: ["Confirmed delivery arrangements", "पुष्टि भएको डेलिभरी व्यवस्था"],
    deliveryAreas: ["Confirmed delivery areas", "पुष्टि भएको डेलिभरी क्षेत्र"],
    paymentMethods: ["Accepted payment methods", "स्वीकारिने भुक्तानी माध्यम"],
    brands: [
      "Verified supplier / brand relationships",
      "पुष्टि भएका आपूर्तिकर्ता / ब्रान्ड सम्बन्ध",
    ],
    facebook: ["Facebook URL", "Facebook लिंक"],
    instagram: ["Instagram URL", "Instagram लिंक"],
    quotationValidityDays: [
      "Default validity in days",
      "सामान्य मान्य अवधि (दिन)",
    ],
  };
  return (
    <section>
      <h2>{t("Business settings", "व्यवसायको सेटिङ")}</h2>
      <div className="list-actions">
        <button
          className="btn btn-outline"
          onClick={async () => {
            setError("");
            try {
              const result = await staffRequest("/api/staff/notifications", {});
              setNotificationResult(
                result.configured
                  ? t(
                      `Notification retry finished. Delivered: ${result.sent}`,
                      `सूचना पुनः प्रयास पूरा भयो। पठाइएका: ${result.sent}`,
                    )
                  : t(
                      "Configure a notification webhook and secret before retrying.",
                      "फेरि प्रयास गर्नुअघि सूचनाको वेबहुक र गोप्य कोड राख्नुहोस्।",
                    ),
              );
            } catch (e) {
              setError(
                e instanceof Error ? e.message : "Notification retry failed.",
              );
            }
          }}
        >
          {t(
            "Retry pending business alerts",
            "बाँकी व्यवसाय सूचना फेरि पठाउने प्रयास गर्नुहोस्",
          )}
        </button>
      </div>
      {notificationResult && <p role="status">{notificationResult}</p>}
      <p>
        {t(
          "Publish only confirmed information. Leave unknown services and relationships blank. Runtime contact details update after reloading the public site. The exact map and SEO identity remain in central config and need a reviewed deployment when changed.",
          "पुष्टि भएको विवरण मात्र राख्नुहोस्। थाहा नभएको सेवा वा सम्बन्ध खाली राख्नुहोस्। सार्वजनिक साइट फेरि खोल्दा सम्पर्क विवरण अद्यावधिक हुन्छ। नक्सा र SEO पहिचान केन्द्रीय कन्फिगमा छन्; परिवर्तन समीक्षा गरेर डिप्लोय गर्नुपर्छ।",
        )}
      </p>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {settings && (
        <form
          className="business-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            setSaved(false);
            const f = new FormData(e.currentTarget);
            const value = Object.fromEntries(f.entries());
            try {
              await staffRequest("/api/staff/settings", value);
              setSaved(true);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Unable to save.");
            }
          }}
        >
          <div className="form-grid">
            {(
              Object.keys(
                defaultBusinessSettings,
              ) as (keyof PublicBusinessSettings)[]
            ).map((key) => (
              <label className="field" key={key}>
                {t(...labels[key])}
                <input
                  name={key}
                  type={key === "quotationValidityDays" ? "number" : "text"}
                  defaultValue={settings[key]}
                  maxLength={1000}
                />
              </label>
            ))}
          </div>
          <button className="btn">
            {t("Save verified information", "पुष्टि भएको विवरण सुरक्षित गर्नुहोस्")}
          </button>
          {saved && (
            <p role="status">{t("Settings saved.", "सेटिङ सुरक्षित भयो।")}</p>
          )}
        </form>
      )}
    </section>
  );
}
