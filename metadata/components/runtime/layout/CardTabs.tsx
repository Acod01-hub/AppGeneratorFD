"use client";

import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";

const cardShape = {
  title: field(z.string(), ""),
  padding: field(z.boolean(), true),
};

function CardComponent({ node, renderNode }: RuntimeComponentProps) {
  const { title, padding } = node.props;
  const children = node.children ?? [];
  return (
    <div className="rounded-lg border border-ink-line bg-ink-soft shadow-panel">
      {title ? (
        <div className="border-b border-ink-line px-4 py-3">
          <h3 className="font-sans text-sm font-semibold text-paper">{title}</h3>
        </div>
      ) : null}
      <div className={padding ? "p-4" : ""}>
        {children.length === 0 ? (
          <p className="text-xs italic text-slate-500">(empty card)</p>
        ) : (
          <div className="flex flex-col gap-3">{children.map((c) => renderNode(c))}</div>
        )}
      </div>
    </div>
  );
}

export const cardDefinition: ComponentDefinition = {
  type: "layout.card",
  category: "layout",
  label: "Card",
  acceptsChildren: true,
  normalizeProps: (raw, ctx, path) => normalizeProps(cardShape, raw, ctx, path),
  Component: CardComponent,
};

const tabsShape = {
  defaultIndex: field(z.number().int().min(0), 0),
};

function TabsComponent({ node, renderNode }: RuntimeComponentProps) {
  const children = node.children ?? [];
  const safeDefault = Math.min(node.props.defaultIndex, Math.max(children.length - 1, 0));
  const [active, setActive] = React.useState(safeDefault);

  if (children.length === 0) {
    return <p className="text-xs italic text-slate-500">(tabs has no children)</p>;
  }
  const labels = children.map((c, i) => (typeof c.props?.tabLabel === "string" && c.props.tabLabel ? c.props.tabLabel : `Tab ${i + 1}`));

  return (
    <div>
      <div className="flex gap-1 border-b border-ink-line">
        {labels.map((label, i) => (
          <button
            key={children[i].key}
            type="button"
            onClick={() => setActive(i)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              active === i ? "border-signal text-paper" : "border-transparent text-slate-400 hover:text-paper"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="pt-3">{renderNode(children[active])}</div>
    </div>
  );
}

export const tabsDefinition: ComponentDefinition = {
  type: "layout.tabs",
  category: "layout",
  label: "Tabs",
  acceptsChildren: true,
  normalizeProps: (raw, ctx, path) => normalizeProps(tabsShape, raw, ctx, path),
  Component: TabsComponent,
};
