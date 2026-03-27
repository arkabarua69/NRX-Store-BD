import { Component } from "react";
export class ErrorBoundary extends Component {
    state = {
        hasError: false,
    };
    static getDerivedStateFromError() {
        return { hasError: true };
    }
    componentDidCatch(error, info) {
        console.error("DiamondBD render error", error, info);
    }
    render() {
        if (this.state.hasError) {
            return (<div className="section-shell py-16">
          <div className="surface-card mx-auto max-w-2xl rounded-[32px] p-10 text-center">
            <span className="inline-flex rounded-full bg-indigo-50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-indigo-600">
              Something went wrong
            </span>
            <h1 className="mt-5 text-3xl font-extrabold text-[var(--text-primary)]">
              DiamondBD hit an unexpected issue
            </h1>
            <p className="mt-4 text-[var(--text-secondary)]">
              Please retry the page. If the issue continues, our team can help from the admin side.
            </p>
            <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-8">
              Retry Page
            </button>
          </div>
        </div>);
        }
        return this.props.children;
    }
}
