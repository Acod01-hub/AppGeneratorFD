"use client";

import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { normalizeActions, ActionConfig } from "../../../lib/config/types";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";
import { useActionRunner } from "../../../lib/runtime/actions";

const shape = {
  label: field(z.string(), "Button"),
  variant: field(z.enum(["primary", "secondary", "ghost", "danger"]), "primary" as const),
  disabled: field(z.boolean(), false),
};

const variantClass: Record<string, string> = {
  primary: "bg-signal hover:bg-signal-soft text-white",
  secondary: "bg-ink-line hover:bg-slate-700 text-paper",
  ghost: "bg-transparent hover:bg-ink-line text-paper border border-ink-line",
  danger: "bg-coral hover:bg-coral/80 text-white",
};

function ButtonComponent({ node }: RuntimeComponentProps) {
  const { label, variant, disabled } = node.props;
  const actions: ActionConfig[] = node.props.__actions ?? [];
  const { runActions } = useActionRunner();
  const [busy, setBusy] = React.useState(false);

  const onClick = async () => {
    if (disabled || busy || actions.length === 0) return;
    setBusy(true);
    try {
      await runActions(actions, {});
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantClass[variant]}`}
    >
      {busy ? "Working…" : label}
    </button>
  );
}

export const buttonDefinition: ComponentDefinition = {
  type: "button",
  category: "primitive",
  label: "Button",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => {
    const props = normalizeProps(shape, raw, ctx, path);
    props.__actions = normalizeActions(raw?.action, ctx, `${path}.props.action`);
    return props;
  },
  Component: ButtonComponent,
};
