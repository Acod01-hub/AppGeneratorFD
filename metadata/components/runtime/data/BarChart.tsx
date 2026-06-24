import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";
import { useDataSource } from "../../../lib/hooks/useDataSource";

const shape = {
  title: field(z.string(), ""),
  dataSource: field(z.string(), ""),
  xField: field(z.string(), ""),
  yField: field(z.string(), ""),
  color: field(z.enum(["signal", "mint", "amber", "coral"]), "signal" as const),
};

const barColor: Record<string, string> = {
  signal: "bg-signal",
  mint: "bg-mint",
  amber: "bg-amber",
  coral: "bg-coral",
};

function BarChartComponent({ node }: RuntimeComponentProps) {
  const { title, dataSource, xField, yField, color } = node.props;
  const { data, loading, error, refresh } = useDataSource(dataSource || undefined);

  if (!dataSource || !xField || !yField) {
    return (
      <div className="rounded-md border border-dashed border-ink-line p-4 text-sm text-slate-500">
        This chart needs <code className="font-mono text-xs">dataSource</code>, <code className="font-mono text-xs">xField</code>, and{" "}
        <code className="font-mono text-xs">yField</code> to render.
      </div>
    );
  }

  if (loading) {
    return <div className="h-40 animate-pulse rounded-lg border border-ink-line bg-ink-line/40" />;
  }
  if (error) {
    return (
      <div className="flex flex-col gap-2 rounded-lg border border-ink-line p-4 text-sm text-coral">
        <span>Couldn&apos;t load &quot;{dataSource}&quot;.</span>
        <button onClick={() => refresh()} className="self-start rounded-md border border-coral/40 px-2.5 py-1 text-xs hover:bg-coral/10">
          Try again
        </button>
      </div>
    );
  }

  const points = data.map((row) => ({ x: String(row[xField] ?? ""), y: Number(row[yField]) || 0 }));
  const max = Math.max(1, ...points.map((p) => p.y));

  return (
    <div className="rounded-lg border border-ink-line bg-ink-soft p-4 shadow-panel">
      {title ? <h3 className="mb-3 font-sans text-sm font-semibold text-paper">{title}</h3> : null}
      {points.length === 0 ? (
        <p className="text-sm text-slate-500">No data to chart yet.</p>
      ) : (
        <div className="flex items-end gap-2" style={{ height: 140 }}>
          {points.map((p, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div
                className={`w-full rounded-t-sm ${barColor[color]} transition-[height]`}
                style={{ height: `${Math.max(4, (p.y / max) * 110)}px` }}
                title={`${p.x}: ${p.y}`}
              />
              <span className="max-w-full truncate font-mono text-[10px] text-slate-400">{p.x}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export const barChartDefinition: ComponentDefinition = {
  type: "chart.bar",
  category: "data",
  label: "Bar chart",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => normalizeProps(shape, raw, ctx, path),
  Component: BarChartComponent,
};
