"use client";

import * as React from "react";
import { useUiStore } from "../../lib/store/useUiStore";

const toneClass: Record<string, string> = {
  info: "border-signal/40 bg-ink-soft text-signal-soft",
  success: "border-mint/40 bg-ink-soft text-mint",
  warning: "border-amber/40 bg-ink-soft text-amber",
  danger: "border-coral/40 bg-ink-soft text-coral",
};

export function Toaster() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-72 flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`flex items-start justify-between gap-2 rounded-md border px-3 py-2 text-sm shadow-panel ${toneClass[t.tone]}`}
        >
          <span>{t.message}</span>
          <button onClick={() => dismissToast(t.id)} className="text-slate-500 hover:text-paper" aria-label="Dismiss">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
