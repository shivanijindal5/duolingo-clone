"use client";

import { Award, X } from "lucide-react";
import { useUserStore } from "@/store/userStore";

export function ToastContainer() {
  const toasts = useUserStore((s) => s.toasts);
  const dismissToast = useUserStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-start gap-3 rounded-2xl border-2 border-duo-gold bg-white dark:bg-[#1B2B32] p-4 shadow-lg"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-duo-gold/20 text-duo-goldDark">
            <Award className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-extrabold text-duo-ink dark:text-white">
              {t.title}
            </p>
            {t.description && (
              <p className="text-xs text-duo-muted dark:text-slate-300 mt-0.5">
                {t.description}
              </p>
            )}
          </div>
          <button
            onClick={() => dismissToast(t.id)}
            className="text-duo-muted hover:text-duo-ink"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
