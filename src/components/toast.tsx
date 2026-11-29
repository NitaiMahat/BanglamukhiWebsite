"use client";
import { useTranslation } from "@/lib/use-translation";

import { X } from "lucide-react";
import { notify } from "@/lib/store";

export default function Toast({ message }: { message: string }) {
  const { tr } = useTranslation();
  return (
    <div className="toast toast-enter" role="status">
      <span>{tr(message)}</span>
      <button
        className="icon-btn"
        aria-label={tr("Dismiss notification")}
        onClick={() => notify("")}
      >
        <X size={18} />
      </button>
    </div>
  );
}
