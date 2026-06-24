import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";

const shape = {
  content: field(z.string(), ""),
  variant: field(z.enum(["eyebrow", "h1", "h2", "h3", "body", "caption"]), "body" as const),
  tone: field(z.enum(["default", "muted", "signal", "success", "warning", "danger"]), "default" as const),
};

const toneClass: Record<string, string> = {
  default: "text-paper",
  muted: "text-slate-400",
  signal: "text-signal-soft",
  success: "text-mint",
  warning: "text-amber",
  danger: "text-coral",
};

const variantClass: Record<string, string> = {
  eyebrow: "font-mono text-xs uppercase tracking-[0.14em] text-slate-400",
  h1: "font-sans text-3xl font-semibold tracking-tight",
  h2: "font-sans text-2xl font-semibold tracking-tight",
  h3: "font-sans text-lg font-semibold",
  body: "font-sans text-sm leading-relaxed",
  caption: "font-mono text-xs text-slate-500",
};

function TextComponent({ node }: RuntimeComponentProps) {
  const { content, variant, tone } = node.props;
  if (!content) {
    return <p className="font-sans text-sm italic text-slate-500">(empty text)</p>;
  }
  return <p className={`${variantClass[variant]} ${variant === "eyebrow" ? "" : toneClass[tone]}`}>{content}</p>;
}

export const textDefinition: ComponentDefinition = {
  type: "text",
  category: "primitive",
  label: "Text",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => normalizeProps(shape, raw, ctx, path),
  Component: TextComponent,
};
