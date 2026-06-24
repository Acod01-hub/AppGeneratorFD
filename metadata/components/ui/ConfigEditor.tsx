"use client";

import * as React from "react";

export function ConfigEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const gutterRef = React.useRef<HTMLDivElement>(null);
  const lines = React.useMemo(() => value.split("\n").length, [value]);

  const onScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
  };

  return (
    <div className="flex h-full overflow-hidden rounded-lg border border-ink-line bg-ink">
      <div
        ref={gutterRef}
        className="select-none overflow-hidden bg-ink-soft px-2 py-3 text-right font-mono text-xs leading-5 text-slate-600"
        style={{ width: 40 }}
      >
        {Array.from({ length: lines }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={onScroll}
        spellCheck={false}
        className="h-full w-full flex-1 resize-none bg-transparent px-3 py-3 font-mono text-xs leading-5 text-paper outline-none"
        style={{ tabSize: 2 }}
      />
    </div>
  );
}
