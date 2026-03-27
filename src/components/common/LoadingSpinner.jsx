export function LoadingSpinner() {
    return (<div className="section-shell py-16 text-center">
      <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[var(--primary-pale)] border-t-[var(--primary)]"/>
      <p className="mt-4 text-sm font-medium text-[var(--text-secondary)]">Loading DiamondBD...</p>
    </div>);
}
