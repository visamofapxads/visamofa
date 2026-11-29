import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-navy-50 px-4 text-center">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-navy-500">
            Please refresh the page or return to the homepage.
          </p>
          <a
            href="/"
            className="mt-6 rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white"
          >
            Return Home
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}
