import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";

const gapClass: Record<number, string> = {
  0: "my-0",
  1: "my-1",
  2: "my-2",
  3: "my-3",
  4: "my-4",
  5: "my-5",
  6: "my-6",
  8: "my-8",
  10: "my-10",
  12: "my-12",
};

const dividerShape = { spacing: field(z.number().min(0).max(12), 4) };

function nearestGap(n: number) {
  const keys = Object.keys(gapClass).map(Number);
  return keys.reduce((best, k) => (Math.abs(k - n) < Math.abs(best - n) ? k : best), keys[0]);
}

function DividerComponent({ node }: RuntimeComponentProps) {
  return (
    <div className={gapClass[nearestGap(node.props.spacing)]}>
      <hr className="border-ink-line" />
    </div>
  );
}

export const dividerDefinition: ComponentDefinition = {
  type: "divider",
  category: "primitive",
  label: "Divider",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => normalizeProps(dividerShape, raw, ctx, path),
  Component: DividerComponent,
};

const alertShape = {
  tone: field(z.enum(["info", "success", "warning", "danger"]), "info" as const),
  title: field(z.string(), ""),
  message: field(z.string(), ""),
};

const alertTone: Record<string, string> = {
  info: "border-signal/40 bg-signal/10 text-signal-soft",
  success: "border-mint/40 bg-mint/10 text-mint",
  warning: "border-amber/40 bg-amber/10 text-amber",
  danger: "border-coral/40 bg-coral/10 text-coral",
};

function AlertComponent({ node }: RuntimeComponentProps) {
  const { tone, title, message } = node.props;
  return (
    <div className={`rounded-md border px-3.5 py-3 text-sm ${alertTone[tone]}`}>
      {title ? <p className="font-medium">{title}</p> : null}
      <p className="text-paper/90">{message || "(no message)"}</p>
    </div>
  );
}

export const alertDefinition: ComponentDefinition = {
  type: "alert",
  category: "primitive",
  label: "Alert",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => normalizeProps(alertShape, raw, ctx, path),
  Component: AlertComponent,
};
