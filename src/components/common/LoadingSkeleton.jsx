export function LoadingSkeleton({ type = "card", count = 1, className = "", }) {
    const items = Array.from({ length: count }, (_, index) => index);
    if (type === "text") {
        return (<div className={`space-y-3 ${className}`}>
        {items.map((item) => (<div key={item} className="h-4 animate-pulse rounded-full bg-slate-200"/>))}
      </div>);
    }
    if (type === "table") {
        return (<div className={`space-y-3 ${className}`}>
        {items.map((item) => (<div key={item} className="grid animate-pulse grid-cols-[1.1fr_1fr_1fr_0.8fr_0.9fr] gap-3 rounded-[24px] border border-slate-200 bg-white px-4 py-4 shadow-[0_12px_28px_rgba(15,23,42,0.04)]">
            <div className="h-4 rounded-full bg-slate-200"/>
            <div className="h-4 rounded-full bg-slate-200"/>
            <div className="h-4 rounded-full bg-slate-200"/>
            <div className="h-4 rounded-full bg-slate-200"/>
            <div className="h-4 rounded-full bg-slate-200"/>
          </div>))}
      </div>);
    }
    return (<div className={`grid gap-4 ${className}`}>
      {items.map((item) => (<div key={item} className="surface-card rounded-[22px] p-5">
          <div className="h-5 w-24 animate-pulse rounded-full bg-indigo-100"/>
          <div className="mt-5 h-12 w-12 animate-pulse rounded-2xl bg-indigo-100"/>
          <div className="mt-5 h-4 w-20 animate-pulse rounded-full bg-slate-200"/>
          <div className="mt-2 h-7 w-24 animate-pulse rounded-full bg-slate-200"/>
          <div className="mt-2 h-4 w-16 animate-pulse rounded-full bg-slate-200"/>
          <div className="mt-5 h-4 w-20 animate-pulse rounded-full bg-slate-200"/>
          <div className="mt-2 h-7 w-24 animate-pulse rounded-full bg-slate-200"/>
          <div className="mt-5 h-11 w-full animate-pulse rounded-xl bg-indigo-100"/>
        </div>))}
    </div>);
}
