import { z } from "zod";
import { DiagnosticsCtx, pushDiag } from "./types";

export type FieldSpec<T> = { schema: z.ZodType<T>; default: T };

export function field<T>(schema: z.ZodType<T>, fallback: T): FieldSpec<T> {
  return { schema, default: fallback };
}

/**
 * Normalizes a raw props object against a shape of field specs.
 * - Missing keys silently take their default (absence is normal, not an error).
 * - Present-but-invalid values fall back to default AND emit a diagnostic,
 *   so broken configs degrade visibly instead of crashing or vanishing.
 */
export function normalizeProps<S extends Record<string, FieldSpec<any>>>(
  shape: S,
  raw: any,
  ctx: DiagnosticsCtx,
  path: string
): Record<string, any> {
  const rawObj = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  if (raw !== undefined && raw !== null && rawObj === raw && typeof raw !== "object") {
    pushDiag(ctx, "warning", path, `"props" was not an object, defaults used for all fields.`);
  }
  const out: Record<string, any> = {};
  for (const key of Object.keys(shape)) {
    const spec = shape[key];
    const val = rawObj[key];
    if (val === undefined) {
      out[key] = spec.default;
      continue;
    }
    const r = spec.schema.safeParse(val);
    if (r.success) {
      out[key] = r.data;
    } else {
      out[key] = spec.default;
      const reason = r.error.issues[0]?.message ?? "invalid value";
      pushDiag(ctx, "warning", `${path}.props.${key}`, `Invalid value for "${key}" (${reason}), used default.`);
    }
  }
  return out as any;
}

export function isPlainObject(v: any): v is Record<string, any> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/**
 * Fields need a stable `name` to bind to form state. Unlike most props,
 * a missing/blank name is generated rather than silently defaulted, and
 * is always reported -- a silently-renamed field is the kind of thing
 * that should be visible in diagnostics, not just "working".
 */
export function requiredName(raw: any, ctx: DiagnosticsCtx, path: string): string {
  const val = raw && typeof raw === "object" ? raw.name : undefined;
  if (typeof val === "string" && val.trim()) return val.trim();
  const fallback = `field_${path.replace(/[^a-zA-Z0-9]+/g, "_").slice(-24)}`;
  pushDiag(ctx, "warning", `${path}.props.name`, `Field is missing "name", generated "${fallback}" so it can still bind to form state.`);
  return fallback;
}
