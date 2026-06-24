import * as React from "react";
import { DiagnosticsCtx, NormalizedNode } from "../config/types";

export interface RuntimeComponentProps {
  node: NormalizedNode;
  /** Renders a child node through the same pipeline (error boundary + inspector). */
  renderNode: (child: NormalizedNode) => React.ReactNode;
  inspect: boolean;
}

export interface ComponentDefinition {
  /** Unique string used as `type` in the JSON config, e.g. "field.input". */
  type: string;
  category: "layout" | "form" | "data" | "primitive";
  /** Human label shown in diagnostics / the unknown-component fallback. */
  label?: string;
  /** Coerces raw `props` into a safe object; never throws, emits diagnostics on the ctx. */
  normalizeProps: (raw: any, ctx: DiagnosticsCtx, path: string) => Record<string, any>;
  /** Whether this node type is allowed to carry `children`. */
  acceptsChildren: boolean;
  Component: React.ComponentType<RuntimeComponentProps>;
}

const registry = new Map<string, ComponentDefinition>();

/**
 * Adding a new component to the runtime takes three steps:
 *   1. Write the React component (it receives { node, renderNode, inspect }).
 *   2. Write normalizeProps(raw, ctx, path) using lib/config/safe's `field` + `normalizeProps`.
 *   3. Call registerComponent({ type, ... }) once, anywhere before render
 *      (see lib/runtime/registerBuiltins.ts for the built-in set).
 * Nothing else in the renderer, store, or diagnostics layer needs to change.
 */
export function registerComponent(def: ComponentDefinition) {
  registry.set(def.type, def);
}

export function getComponent(type: string): ComponentDefinition | undefined {
  return registry.get(type);
}

export function listComponents(): ComponentDefinition[] {
  return Array.from(registry.values());
}

export function isRegistered(type: string): boolean {
  return registry.has(type);
}
