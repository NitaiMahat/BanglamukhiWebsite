"use client";
import { useTranslation } from "@/lib/use-translation";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { notify, useStore, initializeLanguage } from "@/lib/store";
import { LocalizedValidation } from "./localized-validation";
export { Photo } from "./photo";
import Toast from "./toast";
export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const { tr } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    else if (!open && d?.open) d.close();
    if (open) {
      const before = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = before;
      };
    }
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={tr(title)}
    >
      <div className="modal-head">
        <h2>{tr(title)}</h2>
        <button
          className="icon-btn"
          aria-label={tr("Close dialog")}
          onClick={onClose}
        >
          <X size={22} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function ClientShell({ children }: { children: ReactNode }) {
  const { tr,language } = useTranslation();
  const { toast, storageError } = useStore();
  useEffect(() => initializeLanguage(), []);
  useEffect(() => {
    document.documentElement.lang = language === "ne" ? "ne" : "en";
  }, [language]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => notify(""), 5000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  return (
    <>
      <LocalizedValidation />
      {children}
      {storageError && (
        <div className="storage-warning" role="alert">
          {tr(
            "Browser storage is unavailable or invalid. Changes may not persist. Enable local storage to keep your demo quotations.",
          )}
        </div>
      )}
      {toast && <Toast message={toast} />}
    </>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { tr } = useTranslation();
  return (
    <div className="empty-state">
      <h2>{tr(title)}</h2>
      {children}
    </div>
  );
}
