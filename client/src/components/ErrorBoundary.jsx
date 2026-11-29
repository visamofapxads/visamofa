import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || '' };
  }

  componentDidCatch(error, info) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-navy-50 px-4 text-center">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-sm text-navy-500">
            Please refresh the page or return to the homepage.
          </p>
          {this.state.errorMessage && (
            <p className="mt-2 max-w-md rounded-lg bg-red-50 px-3 py-1.5 font-mono text-xs text-red-700">
              {this.state.errorMessage}
            </p>
          )}
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="rounded-xl border border-navy-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-700"
            >
              Try Again
            </button>
            <a
              href="/"
              className="rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white"
            >
              Return Home
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
