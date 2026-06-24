import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";
import { useDataSource } from "../../../lib/hooks/useDataSource";

const shape = {
  label: field(z.string(), "Metric"),
  dataSource: field(z.string(), ""),
  aggregate: field(z.enum(["count", "sum", "avg", "first"]), "count" as const),
  field: field(z.string(), ""),
  value: field(z.union([z.string(), z.number()]), ""),
  tone: field(z.enum(["default", "signal", "success", "warning", "danger"]), "default" as const),
};

const toneClass: Record<string, string> = {
  default: "text-paper",
  signal: "text-signal-soft",
  success: "text-mint",
  warning: "text-amber",
  danger: "text-coral",
};

function computeAggregate(data: Record<string, any>[], aggregate: string, fieldName: string) {
  if (aggregate === "count") return data.length;
  const nums = data.map((r) => Number(r[fieldName])).filter((n) => !Number.isNaN(n));
  if (aggregate === "first") return data[0]?.[fieldName] ?? "—";
  if (nums.length === 0) return 0;
  const sum = nums.reduce((a, b) => a + b, 0);
  return aggregate === "sum" ? sum : Math.round((sum / nums.length) * 100) / 100;
}

function StatCardComponent({ node }: RuntimeComponentProps) {
  const { label, dataSource, aggregate, field: fieldName, value, tone } = node.props;
  const { data, loading, error } = useDataSource(dataSource || undefined);

  let display: React.ReactNode = value || "—";
  if (dataSource) {
    if (loading) display = <span className="inline-block h-7 w-12 animate-pulse rounded bg-ink-line" />;
    else if (error) display = <span className="text-sm text-coral">error</span>;
    else display = computeAggregate(data, aggregate, fieldName);
  }

  return (
    <div className="rounded-lg border border-ink-line bg-ink-soft p-4 shadow-panel">
      <p className="font-mono text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${toneClass[tone]}`}>{display}</p>
    </div>
  );
}

export const statCardDefinition: ComponentDefinition = {
  type: "dashboard.stat",
  category: "data",
  label: "Stat card",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => normalizeProps(shape, raw, ctx, path),
  Component: StatCardComponent,
};
