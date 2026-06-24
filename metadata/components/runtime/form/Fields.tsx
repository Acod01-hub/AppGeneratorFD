"use client";

import * as React from "react";
import { z } from "zod";
import { field, normalizeProps, requiredName } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";
import { useFormKey } from "../../../lib/runtime/FormContext";
import { useFormStore } from "../../../lib/store/useFormStore";

const inputBase =
  "w-full rounded-md border border-ink-line bg-ink px-3 py-2 text-sm text-paper placeholder:text-slate-500 focus:border-signal";

function FieldShell({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      {label ? (
        <span className="font-mono text-xs uppercase tracking-wide text-slate-400">
          {label}
          {required ? <span className="text-coral"> *</span> : null}
        </span>
      ) : null}
      {children}
      {error ? <span className="text-xs text-coral">{error}</span> : null}
    </label>
  );
}

// ---- field.input ----------------------------------------------------------

const inputShape = {
  label: field(z.string(), ""),
  inputType: field(z.enum(["text", "email", "password", "number", "date", "tel", "url"]), "text" as const),
  placeholder: field(z.string(), ""),
  required: field(z.boolean(), false),
  defaultValue: field(z.union([z.string(), z.number()]), ""),
};

function FieldInputComponent({ node }: RuntimeComponentProps) {
  const formKey = useFormKey();
  const { name } = node.props;
  const { label, inputType, placeholder, required, defaultValue } = node.props;
  const value = useFormStore((s) => s.forms[formKey]?.values?.[name] ?? defaultValue);
  const error = useFormStore((s) => s.forms[formKey]?.errors?.[name]);
  const setValue = useFormStore((s) => s.setValue);

  return (
    <FieldShell label={label || name} required={required} error={error}>
      <input
        type={inputType}
        placeholder={placeholder}
        value={value}
        required={required}
        onChange={(e) => setValue(formKey, name, e.target.value)}
        className={inputBase}
      />
    </FieldShell>
  );
}

export const fieldInputDefinition: ComponentDefinition = {
  type: "field.input",
  category: "form",
  label: "Input",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => {
    const props = normalizeProps(inputShape, raw, ctx, path);
    props.name = requiredName(raw, ctx, path);
    return props;
  },
  Component: FieldInputComponent,
};

// ---- field.textarea ---------------------------------------------------------

const textareaShape = {
  label: field(z.string(), ""),
  placeholder: field(z.string(), ""),
  required: field(z.boolean(), false),
  rows: field(z.number().int().min(1).max(20), 4),
  defaultValue: field(z.string(), ""),
};

function FieldTextareaComponent({ node }: RuntimeComponentProps) {
  const formKey = useFormKey();
  const { name, label, placeholder, required, rows, defaultValue } = node.props;
  const value = useFormStore((s) => s.forms[formKey]?.values?.[name] ?? defaultValue);
  const error = useFormStore((s) => s.forms[formKey]?.errors?.[name]);
  const setValue = useFormStore((s) => s.setValue);

  return (
    <FieldShell label={label || name} required={required} error={error}>
      <textarea
        placeholder={placeholder}
        rows={rows}
        value={value}
        required={required}
        onChange={(e) => setValue(formKey, name, e.target.value)}
        className={inputBase}
      />
    </FieldShell>
  );
}

export const fieldTextareaDefinition: ComponentDefinition = {
  type: "field.textarea",
  category: "form",
  label: "Textarea",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => {
    const props = normalizeProps(textareaShape, raw, ctx, path);
    props.name = requiredName(raw, ctx, path);
    return props;
  },
  Component: FieldTextareaComponent,
};

// ---- field.select -----------------------------------------------------------

const optionSchema = z.object({ label: z.string(), value: z.union([z.string(), z.number()]) });
const selectShape = {
  label: field(z.string(), ""),
  required: field(z.boolean(), false),
  defaultValue: field(z.union([z.string(), z.number()]), ""),
};

function FieldSelectComponent({ node }: RuntimeComponentProps) {
  const formKey = useFormKey();
  const { name, label, required, defaultValue } = node.props;
  const options: { label: string; value: string | number }[] = node.props.__options ?? [];
  const value = useFormStore((s) => s.forms[formKey]?.values?.[name] ?? defaultValue);
  const error = useFormStore((s) => s.forms[formKey]?.errors?.[name]);
  const setValue = useFormStore((s) => s.setValue);

  return (
    <FieldShell label={label || name} required={required} error={error}>
      {options.length === 0 ? (
        <p className="text-xs italic text-slate-500">(no valid options configured)</p>
      ) : (
        <select
          value={value}
          required={required}
          onChange={(e) => setValue(formKey, name, e.target.value)}
          className={inputBase}
        >
          <option value="" disabled>
            Select…
          </option>
          {options.map((opt) => (
            <option key={String(opt.value)} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}

export const fieldSelectDefinition: ComponentDefinition = {
  type: "field.select",
  category: "form",
  label: "Select",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => {
    const props = normalizeProps(selectShape, raw, ctx, path);
    props.name = requiredName(raw, ctx, path);
    const rawOptions = Array.isArray(raw?.options) ? raw.options : [];
    const cleaned: { label: string; value: string | number }[] = [];
    rawOptions.forEach((o: any, i: number) => {
      const r = optionSchema.safeParse(o);
      if (r.success) cleaned.push(r.data);
    });
    if (rawOptions.length > 0 && cleaned.length < rawOptions.length) {
      ctx.diagnostics.push({
        id: `d_opt_${path}_${Math.random().toString(36).slice(2, 7)}`,
        level: "warning",
        path: `${path}.props.options`,
        message: `Dropped ${rawOptions.length - cleaned.length} invalid option(s); each option needs a label and value.`,
      });
    }
    props.__options = cleaned;
    return props;
  },
  Component: FieldSelectComponent,
};

// ---- field.checkbox ----------------------------------------------------------

const checkboxShape = {
  label: field(z.string(), ""),
  defaultChecked: field(z.boolean(), false),
};

function FieldCheckboxComponent({ node }: RuntimeComponentProps) {
  const formKey = useFormKey();
  const { name, label, defaultChecked } = node.props;
  const checked = useFormStore((s) => s.forms[formKey]?.values?.[name] ?? defaultChecked);
  const setValue = useFormStore((s) => s.setValue);

  return (
    <label className="flex items-center gap-2 text-sm text-paper">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => setValue(formKey, name, e.target.checked)}
        className="h-4 w-4 rounded border-ink-line bg-ink accent-signal"
      />
      {label || name}
    </label>
  );
}

export const fieldCheckboxDefinition: ComponentDefinition = {
  type: "field.checkbox",
  category: "form",
  label: "Checkbox",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => {
    const props = normalizeProps(checkboxShape, raw, ctx, path);
    props.name = requiredName(raw, ctx, path);
    return props;
  },
  Component: FieldCheckboxComponent,
};
