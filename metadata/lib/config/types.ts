// Shared types for the metadata-driven runtime.
// Kept deliberately loose at the "raw" boundary (unknown JSON in) and
// strict at the "normalized" boundary (safe-to-render data out).

export type DiagnosticLevel = "info" | "warning" | "error";

export interface Diagnostic {
  id: string;
  level: DiagnosticLevel;
  path: string; // e.g. pages[0].root.children[2].props.columns
  message: string;
  nodeType?: string;
}

export interface DiagnosticsCtx {
  diagnostics: Diagnostic[];
  nodeCount: { n: number };
  maxNodes: number;
  maxDepth: number;
}

export function newCtx(maxNodes = 1500, maxDepth = 40): DiagnosticsCtx {
  return { diagnostics: [], nodeCount: { n: 0 }, maxNodes, maxDepth };
}

let seq = 0;
export function pushDiag(
  ctx: DiagnosticsCtx,
  level: DiagnosticLevel,
  path: string,
  message: string,
  nodeType?: string
) {
  seq += 1;
  ctx.diagnostics.push({ id: `d_${seq}`, level, path, message, nodeType });
}

// A normalized, render-safe component node. `props` has already been
// coerced/defaulted by the owning component's own normalizer.
export interface NormalizedNode {
  key: string; // stable react key, doubles as the diagnostics path
  type: string;
  unknown: boolean; // true when `type` had no registry entry
  props: Record<string, any>;
  children?: NormalizedNode[];
  raw?: any; // original raw node, kept only for unknown/error display
}

export interface NormalizedPage {
  id: string;
  title: string;
  route: string;
  root: NormalizedNode;
}

export interface DataSourceField {
  name: string;
  type: "string" | "number" | "boolean" | "date";
  label: string;
}

export interface NormalizedDataSource {
  name: string;
  label: string;
  fields: DataSourceField[];
  seed: Record<string, any>[];
}

export interface NormalizedAppConfig {
  appName: string;
  pages: NormalizedPage[];
  dataSources: NormalizedDataSource[];
}

// ---- Actions / workflows -------------------------------------------------

export type ActionConfig =
  | { type: "apiCall"; method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; resource: string; idFrom?: string }
  | { type: "navigate"; to: string }
  | { type: "toast"; message: string; tone?: "info" | "success" | "warning" | "danger" }
  | { type: "refresh"; dataSource: string }
  | { type: "unknown"; raw: any };

export function normalizeAction(raw: any, ctx: DiagnosticsCtx, path: string): ActionConfig | null {
  if (!raw || typeof raw !== "object") {
    pushDiag(ctx, "warning", path, "Action entry was not an object, ignored.");
    return null;
  }
  const t = raw.type;
  switch (t) {
    case "apiCall":
      if (typeof raw.resource !== "string" || !raw.resource.trim()) {
        pushDiag(ctx, "warning", path, "apiCall action missing 'resource', ignored.");
        return null;
      }
      return {
        type: "apiCall",
        method: ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(raw.method) ? raw.method : "POST",
        resource: raw.resource,
        idFrom: typeof raw.idFrom === "string" ? raw.idFrom : undefined,
      };
    case "navigate":
      if (typeof raw.to !== "string" || !raw.to.trim()) {
        pushDiag(ctx, "warning", path, "navigate action missing 'to', ignored.");
        return null;
      }
      return { type: "navigate", to: raw.to };
    case "toast":
      return {
        type: "toast",
        message: typeof raw.message === "string" ? raw.message : "Done.",
        tone: ["info", "success", "warning", "danger"].includes(raw.tone) ? raw.tone : "info",
      };
    case "refresh":
      if (typeof raw.dataSource !== "string" || !raw.dataSource.trim()) {
        pushDiag(ctx, "warning", path, "refresh action missing 'dataSource', ignored.");
        return null;
      }
      return { type: "refresh", dataSource: raw.dataSource };
    default:
      pushDiag(ctx, "warning", path, `Unknown action type "${String(t)}", ignored.`);
      return null;
  }
}

export function normalizeActions(raw: any, ctx: DiagnosticsCtx, path: string): ActionConfig[] {
  if (raw === undefined || raw === null) return [];
  const list = Array.isArray(raw) ? raw : [raw];
  const out: ActionConfig[] = [];
  list.forEach((entry, i) => {
    const a = normalizeAction(entry, ctx, `${path}[${i}]`);
    if (a) out.push(a);
  });
  return out;
}
