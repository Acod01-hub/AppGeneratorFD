"use client";

import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ActionConfig, NormalizedNode, normalizeActions } from "../../../lib/config/types";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";
import { FormKeyContext } from "../../../lib/runtime/FormContext";
import { useFormStore } from "../../../lib/store/useFormStore";
import { useActionRunner } from "../../../lib/runtime/actions";

const shape = {
  title: field(z.string(), ""),
  formId: field(z.string(), ""),
  submitLabel: field(z.string(), "Submit"),
  resetOnSubmit: field(z.boolean(), false),
};

function collectRequiredFields(node: NormalizedNode): { name: string; label: string }[] {
  const out: { name: string; label: string }[] = [];
  const walk = (n: NormalizedNode) => {
    if (n.type.startsWith("field.") && n.props.required && n.props.name) {
      out.push({ name: n.props.name, label: n.props.label || n.props.name });
    }
    (n.children ?? []).forEach(walk);
  };
  (node.children ?? []).forEach(walk);
  return out;
}

function FormComponent({ node, renderNode }: RuntimeComponentProps) {
  const formKey = node.props.formId || node.key;
  const { title, submitLabel, resetOnSubmit } = node.props;
  const actions: ActionConfig[] = node.props.__actions ?? [];
  const { runActions } = useActionRunner();

  const ensureForm = useFormStore((s) => s.ensureForm);
  const values = useFormStore((s) => s.forms[formKey]?.values ?? {});
  const submitting = useFormStore((s) => s.forms[formKey]?.submitting ?? false);
  const setError = useFormStore((s) => s.setError);
  const clearErrors = useFormStore((s) => s.clearErrors);
  const setSubmitting = useFormStore((s) => s.setSubmitting);
  const resetForm = useFormStore((s) => s.resetForm);

  React.useEffect(() => {
    ensureForm(formKey);
  }, [formKey, ensureForm]);

  const children = node.children ?? [];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    clearErrors(formKey);

    const required = collectRequiredFields(node);
    let hasError = false;
    for (const r of required) {
      const v = values[r.name];
      if (v === undefined || v === null || v === "") {
        setError(formKey, r.name, `${r.label} is required.`);
        hasError = true;
      }
    }
    if (hasError) return;

    setSubmitting(formKey, true);
    try {
      await runActions(actions, { formValues: values });
      if (resetOnSubmit) resetForm(formKey);
    } finally {
      setSubmitting(formKey, false);
    }
  };

  return (
    <FormKeyContext.Provider value={formKey}>
      <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded-lg border border-ink-line bg-ink-soft p-4 shadow-panel">
        {title ? <h3 className="font-sans text-sm font-semibold text-paper">{title}</h3> : null}
        {children.length === 0 ? (
          <p className="text-xs italic text-slate-500">(form has no fields)</p>
        ) : (
          <div className="flex flex-col gap-3">{children.map((c) => renderNode(c))}</div>
        )}
        <div className="pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-signal px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-signal-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Submitting…" : submitLabel}
          </button>
        </div>
      </form>
    </FormKeyContext.Provider>
  );
}

export const formDefinition: ComponentDefinition = {
  type: "form",
  category: "form",
  label: "Form",
  acceptsChildren: true,
  normalizeProps: (raw, ctx, path) => {
    const props = normalizeProps(shape, raw, ctx, path);
    props.__actions = normalizeActions(raw?.action, ctx, `${path}.props.action`);
    return props;
  },
  Component: FormComponent,
};
