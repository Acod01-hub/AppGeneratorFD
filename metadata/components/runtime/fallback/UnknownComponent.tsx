import * as React from "react";
import { NormalizedNode } from "../../../lib/config/types";

export function UnknownComponent({ node }: { node: NormalizedNode }) {
  return (
    <div className="runtime-patch rounded-md p-3">
      <p className="font-mono text-xs text-amber">
        Unknown component type: <span className="font-semibold">&quot;{node.type}&quot;</span>
      </p>
      <p className="mt-1 text-xs text-slate-400">
        This node was skipped safely. Register a component for this type, or fix the <code>type</code> field in the config.
      </p>
      {node.raw?.props ? (
        <pre className="mt-2 max-h-28 overflow-auto rounded bg-ink px-2 py-1.5 font-mono text-[11px] text-slate-400">
          {JSON.stringify(node.raw.props, null, 2).slice(0, 600)}
        </pre>
      ) : null}
    </div>
  );
}
