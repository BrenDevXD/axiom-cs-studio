import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected runtime error interrupted this view.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex items-center justify-center p-6">
          <div
            role="alert"
            className="max-w-lg w-full axiom-surface rounded-[var(--radius-card)] p-7 space-y-4"
          >
            <h1 className="type-h3 text-[var(--ink-primary)]">
              Something interrupted your session
            </h1>
            <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)] leading-relaxed">
              We caught an unexpected error before it could disrupt your workspace. Reloading restores your saved local progress cleanly.
            </p>
            <p className="text-[length:var(--text-xs)] font-mono text-[var(--status-danger-text)] bg-[var(--surface-s1)] border border-[var(--border-subtle)] rounded-[var(--radius-control)] p-3 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
