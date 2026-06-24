import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";

const shape = {
  direction: field(z.enum(["row", "col"]), "col" as const),
  gap: field(z.number().min(0).max(12), 4),
  align: field(z.enum(["start", "center", "end", "stretch"]), "stretch" as const),
  wrap: field(z.boolean(), false),
};

const gapClass: Record<number, string> = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
  12: "gap-12",
};
const alignClass: Record<string, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

function nearestGap(n: number) {
  const keys = Object.keys(gapClass).map(Number);
  return keys.reduce((best, k) => (Math.abs(k - n) < Math.abs(best - n) ? k : best), keys[0]);
}

function StackComponent({ node, renderNode }: RuntimeComponentProps) {
  const { direction, gap, align, wrap } = node.props;
  const children = node.children ?? [];
  if (children.length === 0) {
    return <p className="text-xs italic text-slate-500">(empty stack — add children to this layout)</p>;
  }
  return (
    <div
      className={[
        "flex",
        direction === "row" ? "flex-row" : "flex-col",
        wrap ? "flex-wrap" : "",
        gapClass[nearestGap(gap)],
        alignClass[align],
      ].join(" ")}
    >
      {children.map((child) => renderNode(child))}
    </div>
  );
}

export const stackDefinition: ComponentDefinition = {
  type: "layout.stack",
  category: "layout",
  label: "Stack",
  acceptsChildren: true,
  normalizeProps: (raw, ctx, path) => normalizeProps(shape, raw, ctx, path),
  Component: StackComponent,
};
