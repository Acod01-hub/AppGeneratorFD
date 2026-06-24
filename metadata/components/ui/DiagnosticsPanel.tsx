"use client";

import * as React from "react";
import { Diagnostic } from "../../lib/config/types";

const levelStyle: Record<string, string> = {
  error: "text-coral",
  warning: "text-amber",
  info: "text-slate-400",
};

const levelDot: Record<string, string> = {
  error: "bg-coral",
  warning: "bg-amber",
  info: "bg-slate-500",
};

export function DiagnosticsPanel({
  diagnostics,
  parseError,
  open,
  onToggle,
}: {
  diagnostics: Diagnostic[];
  parseError: string | null;
  open: boolean;
  onToggle: () => void;
}) {
  const errorCount = diagnostics.filter((d) => d.level === "error").length + (parseError ? 1 : 0);
  const warningCount = diagnostics.filter((d) => d.level === "warning").length;
  const total = diagnostics.length + (parseError ? 1 : 0);

  return (
    <div className="border-t border-ink-line bg-ink-soft">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-4 py-2 text-left"
      >
        <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-slate-400">
          Diagnostics
          {total === 0 ? (
            <span className="rounded-full bg-mint/15 px-2 py-0.5 text-mint">clean</span>
          ) : (
            <>
              {errorCount > 0 ? <span className="rounded-full bg-coral/15 px-2 py-0.5 text-coral">{errorCount} error{errorCount === 1 ? "" : "s"}</span> : null}
              {warningCount > 0 ? <span className="rounded-full bg-amber/15 px-2 py-0.5 text-amber">{warningCount} warning{warningCount === 1 ? "" : "s"}</span> : null}
            </>
          )}
        </span>
        <span className="text-xs text-slate-500">{open ? "Hide ▴" : "Show ▾"}</span>
      </button>

      {open ? (
        <div className="max-h-56 overflow-y-auto border-t border-ink-line px-4 py-2">
          {total === 0 ? (
            <p className="py-2 text-xs text-slate-500">No issues found. Every node parsed cleanly.</p>
          ) : (
            <ul className="flex flex-col gap-1.5 py-1.5">
              {parseError ? (
                <li className="flex items-start gap-2 text-xs">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                  <span>
                    <span className="font-mono text-coral">JSON.parse</span>{" "}
                    <span className="text-slate-300">{parseError}</span>
                  </span>
                </li>
              ) : null}
              {diagnostics.map((d) => (
                <li key={d.id} className="flex items-start gap-2 text-xs">
                  <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${levelDot[d.level]}`} />
                  <span>
                    <span className={`font-mono ${levelStyle[d.level]}`}>{d.path}</span>{" "}
                    <span className="text-slate-300">{d.message}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
