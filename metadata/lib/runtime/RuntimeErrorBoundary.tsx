"use client";

import * as React from "react";
import { ErrorCard } from "../../components/runtime/fallback/ErrorCard";

interface Props {
  type: string;
  children: React.ReactNode;
}
interface State {
  error: Error | null;
  retryCount: number;
}

export class RuntimeErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null, retryCount: 0 };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error(`[runtime] "${this.props.type}" threw during render:`, error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <ErrorCard
          type={this.props.type}
          message={this.state.error.message || "Unexpected error."}
          onRetry={() => this.setState({ error: null, retryCount: this.state.retryCount + 1 })}
        />
      );
    }
    // `key` forces a full remount of the subtree on retry, clearing whatever
    // local state caused the crash.
    return <React.Fragment key={this.state.retryCount}>{this.props.children}</React.Fragment>;
  }
}
