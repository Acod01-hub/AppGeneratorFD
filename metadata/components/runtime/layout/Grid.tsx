import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";

const shape = {
  columns: field(z.number().int().min(1).max(6), 2),
  gap: field(z.number().min(0).max(12), 4),
};

// Tailwind's JIT only generates classes that appear literally in source, so
// runtime-driven values (e.g. `props.columns` from JSON) must be resolved
// through a fixed map instead of being string-templated.
const colsClass: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5",
  6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-6",
};
const gapClass: Record<number, string> = {
  0: "gap-0", 1: "gap-1", 2: "gap-2", 3: "gap-3", 4: "gap-4",
  5: "gap-5", 6: "gap-6", 8: "gap-8", 10: "gap-10", 12: "gap-12",
};
function nearestGap(n: number) {
  const keys = Object.keys(gapClass).map(Number);
  return keys.reduce((best, k) => (Math.abs(k - n) < Math.abs(best - n) ? k : best), keys[0]);
}

function GridComponent({ node, renderNode }: RuntimeComponentProps) {
  const { columns, gap } = node.props;
  const children = node.children ?? [];
  if (children.length === 0) {
    return <p className="text-xs italic text-slate-500">(empty grid — add children to this layout)</p>;
  }
  return (
    <div className={`grid ${colsClass[columns] ?? colsClass[2]} ${gapClass[nearestGap(gap)]}`}>
      {children.map((child) => renderNode(child))}
    </div>
  );
}

export const gridDefinition: ComponentDefinition = {
  type: "layout.grid",
  category: "layout",
  label: "Grid",
  acceptsChildren: true,
  normalizeProps: (raw, ctx, path) => normalizeProps(shape, raw, ctx, path),
  Component: GridComponent,
};
