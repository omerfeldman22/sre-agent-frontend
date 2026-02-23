import { Component, type ErrorInfo, type ReactNode } from "react";
import { trackException } from "../telemetry/appInsights";
import { ErrorBanner } from "./ErrorBanner";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    trackException(error, {
      componentStack: errorInfo.componentStack ?? "unknown",
    });
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <ErrorBanner
            title="Something went wrong"
            message={this.state.error?.message ?? "An unexpected error occurred."}
            onRetry={this.handleRetry}
          />
        )
      );
    }
    return this.props.children;
  }
}
