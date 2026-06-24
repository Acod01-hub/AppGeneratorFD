import * as React from "react";

export function ErrorCard({ type, message, onRetry }: { type: string; message: string; onRetry: () => void }) {
  return (
    <div className="runtime-error rounded-md p-3">
      <p className="font-mono text-xs text-coral">
        &quot;{type}&quot; failed to render
      </p>
      <p className="mt-1 text-xs text-slate-400">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 rounded-md border border-coral/40 px-2 py-1 font-mono text-[11px] text-coral hover:bg-coral/10"
      >
        Retry this node
      </button>
    </div>
  );
}
