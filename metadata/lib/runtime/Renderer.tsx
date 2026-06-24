"use client";

import * as React from "react";
import { NormalizedNode } from "../config/types";
import { getComponent } from "./registry";
import { RuntimeErrorBoundary } from "./RuntimeErrorBoundary";
import { UnknownComponent } from "../../components/runtime/fallback/UnknownComponent";
import { useUiStore } from "../store/useUiStore";

export function NodeRenderer({ node }: { node: NormalizedNode }) {
  const inspect = useUiStore((s) => s.inspect);

  const renderChild = React.useCallback((child: NormalizedNode) => <NodeRenderer key={child.key} node={child} />, []);

  if (node.unknown) {
    return (
      <div className="runtime-node" data-inspect={inspect ? "on" : "off"}>
        {inspect ? <span className="runtime-node-tag">{node.type} · unknown</span> : null}
        <UnknownComponent node={node} />
      </div>
    );
  }

  const def = getComponent(node.type);
  if (!def) {
    // Shouldn't happen (normalize already checks the registry), but never
    // let a registry/normalize mismatch crash the page either.
    return (
      <div className="runtime-node" data-inspect={inspect ? "on" : "off"}>
        <UnknownComponent node={node} />
      </div>
    );
  }

  const Comp = def.Component;
  return (
    <div className="runtime-node" data-inspect={inspect ? "on" : "off"}>
      {inspect ? <span className="runtime-node-tag">{node.type}</span> : null}
      <RuntimeErrorBoundary type={node.type}>
        <Comp node={node} renderNode={renderChild} inspect={inspect} />
      </RuntimeErrorBoundary>
    </div>
  );
}
