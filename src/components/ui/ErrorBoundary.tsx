import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: ReactNode;
  onResetData?: () => void;
  onRetry?: () => void;
  simulatedError?: string | null;
  disableReloadOnReset?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.warn('SubSlayer ErrorBoundary recovered from error:', error.message, info.componentStack);
    }
  }

  private handleReset = () => {
    if (!this.props.disableReloadOnReset) {
      try {
        window.localStorage.removeItem('subslayer-store-v1');
      } catch {
        // Ignore storage errors
      }
    }
    this.props.onResetData?.();
    this.setState({ hasError: false, errorMessage: '' });
    if (!this.props.disableReloadOnReset) {
      window.location.reload();
    }
  };

  private handleRetry = () => {
    this.props.onRetry?.();
    this.setState({ hasError: false, errorMessage: '' });
  };

  render(): ReactNode {
    const activeError = this.state.hasError
      ? this.state.errorMessage
      : this.props.simulatedError;

    if (!activeError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="glass-raised rounded-none max-w-md w-full p-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-none bg-[#D9381E]/15 border border-[#D9381E]/45 text-[#FF8C7A]">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-[#F4F3EE]">Something went wrong</h2>
          <p className="mt-2 text-sm text-zinc-400">
            {activeError}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button variant="secondary" onClick={this.handleRetry}>
              Try again
            </Button>
            <Button
              variant="danger"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={this.handleReset}
            >
              Reset data
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
