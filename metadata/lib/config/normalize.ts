import { getComponent } from "../runtime/registry";
import { registerBuiltins } from "../runtime/registerBuiltins";
import { isPlainObject } from "./safe";
import {
  DiagnosticsCtx,
  Diagnostic,
  NormalizedAppConfig,
  NormalizedDataSource,
  NormalizedNode,
  NormalizedPage,
  newCtx,
  pushDiag,
} from "./types";

// Built-ins must be registered before any node lookup happens.
registerBuiltins();

function normalizeNode(raw: any, path: string, depth: number, ctx: DiagnosticsCtx): NormalizedNode {
  if (depth > ctx.maxDepth) {
    pushDiag(ctx, "error", path, `Nesting too deep (over ${ctx.maxDepth} levels); subtree truncated.`);
    return { key: path, type: "unknown", unknown: true, props: {}, raw: { props: { note: "truncated: too deep" } } };
  }
  ctx.nodeCount.n += 1;
  if (ctx.nodeCount.n > ctx.maxNodes) {
    pushDiag(ctx, "error", path, `Configuration has over ${ctx.maxNodes} nodes; the rest of the tree was truncated.`);
    return { key: path, type: "unknown", unknown: true, props: {}, raw: { props: { note: "truncated: node limit" } } };
  }

  if (!isPlainObject(raw)) {
    pushDiag(ctx, "warning", path, `Expected a component object, got ${raw === null ? "null" : typeof raw}.`);
    return { key: path, type: "unknown", unknown: true, props: {}, raw: { props: { value: raw } } };
  }

  const type = typeof raw.type === "string" && raw.type.trim() ? raw.type.trim() : "";
  if (!type) {
    pushDiag(ctx, "warning", path, `Node is missing a valid "type" string.`);
    return { key: path, type: "unknown", unknown: true, props: {}, raw };
  }

  const def = getComponent(type);
  if (!def) {
    pushDiag(ctx, "warning", path, `Unknown component type "${type}".`, type);
    return { key: path, type, unknown: true, props: {}, raw };
  }

  let props: Record<string, any>;
  try {
    props = def.normalizeProps(raw.props, ctx, path) ?? {};
  } catch (err: any) {
    pushDiag(ctx, "error", path, `Prop normalization crashed for "${type}" (${err?.message ?? "unknown error"}); used empty props.`, type);
    props = {};
  }

  // `tabLabel` is consumed by a parent <Tabs>, not by the node itself, so
  // it's carried through regardless of which component this node is.
  if (typeof raw.props?.tabLabel === "string") props.tabLabel = raw.props.tabLabel;

  let children: NormalizedNode[] | undefined;
  if (def.acceptsChildren) {
    if (raw.children === undefined) {
      children = [];
    } else if (!Array.isArray(raw.children)) {
      pushDiag(ctx, "warning", `${path}.children`, `"children" must be an array, ignored.`, type);
      children = [];
    } else {
      children = raw.children.map((c: any, i: number) => normalizeNode(c, `${path}.children[${i}]`, depth + 1, ctx));
    }
  } else if (raw.children !== undefined) {
    pushDiag(ctx, "info", `${path}.children`, `"${type}" does not render children; ignored.`, type);
  }

  return { key: path, type, unknown: false, props, children };
}

function normalizePage(raw: any, index: number, ctx: DiagnosticsCtx): NormalizedPage {
  const path = `$.pages[${index}]`;
  if (!isPlainObject(raw)) {
    pushDiag(ctx, "warning", path, `Page entry was not an object; replaced with a placeholder page.`);
    raw = {};
  }
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : `page-${index}`;
  const title = typeof raw.title === "string" && raw.title.trim() ? raw.title.trim() : id;
  let route = typeof raw.route === "string" && raw.route.trim() ? raw.route.trim() : `/${id}`;
  if (!route.startsWith("/")) route = `/${route}`;

  let layoutRaw = raw.layout;
  if (layoutRaw === undefined) {
    pushDiag(ctx, "warning", `${path}.layout`, `Page "${title}" has no "layout"; showing a placeholder.`);
    layoutRaw = { type: "text", props: { content: "This page has no layout defined yet.", variant: "caption" } };
  }

  const root = normalizeNode(layoutRaw, `${path}.layout`, 0, ctx);
  return { id, title, route, root };
}

function normalizeDataSource(raw: any, index: number, ctx: DiagnosticsCtx): NormalizedDataSource {
  const path = `$.dataSources[${index}]`;
  if (!isPlainObject(raw)) {
    pushDiag(ctx, "warning", path, `Data source entry was not an object; replaced with an empty one.`);
    raw = {};
  }
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : `resource_${index}`;
  if (name === `resource_${index}` && raw.name === undefined) {
    pushDiag(ctx, "warning", `${path}.name`, `Data source is missing "name", generated "${name}".`);
  }
  const label = typeof raw.label === "string" && raw.label.trim() ? raw.label.trim() : name;

  let fields: NormalizedDataSource["fields"] = [];
  if (raw.fields !== undefined) {
    if (!Array.isArray(raw.fields)) {
      pushDiag(ctx, "warning", `${path}.fields`, `"fields" must be an array, ignored.`);
    } else {
      raw.fields.forEach((f: any, i: number) => {
        if (!isPlainObject(f) || typeof f.name !== "string" || !f.name.trim()) {
          pushDiag(ctx, "warning", `${path}.fields[${i}]`, `Field entry needs a "name", dropped.`);
          return;
        }
        const fname = f.name.trim();
        const ftype = ["string", "number", "boolean", "date"].includes(f.type) ? f.type : "string";
        fields.push({ name: fname, type: ftype, label: typeof f.label === "string" && f.label ? f.label : fname });
      });
    }
  }

  let seed: Record<string, any>[] = [];
  if (raw.seed !== undefined) {
    if (!Array.isArray(raw.seed)) {
      pushDiag(ctx, "warning", `${path}.seed`, `"seed" must be an array, ignored.`);
    } else {
      raw.seed.forEach((row: any, i: number) => {
        if (isPlainObject(row)) seed.push(row);
        else pushDiag(ctx, "warning", `${path}.seed[${i}]`, `Seed row was not an object, dropped.`);
      });
    }
  }

  return { name, label, fields, seed };
}

export function normalizeConfig(rawInput: unknown): { config: NormalizedAppConfig; diagnostics: Diagnostic[] } {
  const ctx = newCtx();
  let root: any = rawInput;

  if (!isPlainObject(root)) {
    pushDiag(ctx, "error", "$", `Top-level configuration must be a JSON object. Showing an empty app shell instead.`);
    root = {};
  }

  const appName = typeof root.appName === "string" && root.appName.trim() ? root.appName.trim() : "Untitled App";

  let pagesRaw = root.pages;
  if (!Array.isArray(pagesRaw) || pagesRaw.length === 0) {
    pushDiag(ctx, "warning", "$.pages", `No valid "pages" array found; showing a placeholder page.`);
    pagesRaw = [
      {
        id: "placeholder",
        title: "No pages configured",
        route: "/",
        layout: {
          type: "text",
          props: { content: 'Add a "pages" array to your configuration to see content here.', variant: "body" },
        },
      },
    ];
  }

  const pages: NormalizedPage[] = pagesRaw.map((p: any, i: number) => normalizePage(p, i, ctx));

  const seenRoutes = new Set<string>();
  pages.forEach((p, i) => {
    if (seenRoutes.has(p.route)) {
      pushDiag(ctx, "warning", `$.pages[${i}].route`, `Route "${p.route}" is already used by another page.`);
    }
    seenRoutes.add(p.route);
  });

  let dataSourcesRaw = root.dataSources;
  let dataSources: NormalizedDataSource[] = [];
  if (dataSourcesRaw !== undefined) {
    if (!Array.isArray(dataSourcesRaw)) {
      pushDiag(ctx, "warning", "$.dataSources", `"dataSources" must be an array, ignored.`);
    } else {
      dataSources = dataSourcesRaw.map((d: any, i: number) => normalizeDataSource(d, i, ctx));
    }
  }

  const seenNames = new Set<string>();
  dataSources.forEach((d, i) => {
    if (seenNames.has(d.name)) {
      pushDiag(ctx, "warning", `$.dataSources[${i}].name`, `Data source name "${d.name}" is used more than once.`);
    }
    seenNames.add(d.name);
  });

  return { config: { appName, pages, dataSources }, diagnostics: ctx.diagnostics };
}
