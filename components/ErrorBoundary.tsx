import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center h-full min-h-[200px] p-6 bg-red-500/5 border border-red-500/10 rounded-xl">
            <AlertCircle className="text-red-400 mb-2" size={24} />
            <h3 className="text-red-400 font-medium mb-1 text-sm">Visual Component Failed</h3>
            <p className="text-red-400/60 text-[10px] font-mono max-w-xs text-center">{this.state.error?.message || "Unknown error occurred"}</p>
        </div>
      );
    }

    return this.props.children;
  }
}
