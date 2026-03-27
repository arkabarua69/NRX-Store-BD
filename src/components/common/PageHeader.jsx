import { Link } from "react-router-dom";
export function PageHeader({ title, subtitle, breadcrumb }) {
    return (<section className="section-shell pt-5 pb-4 sm:pt-6">
      <div className="panel-shell overflow-hidden bg-white p-5 sm:p-6">
        <nav className="flex flex-wrap items-center gap-y-2 text-sm text-[var(--text-secondary)]">
          {breadcrumb.map((item, index) => (<span key={`${item.label}-${index}`}>
              {index > 0 ? <span className="mx-2 text-slate-300">{">"}</span> : null}
              {item.href ? (<Link to={item.href} className="transition hover:text-[var(--primary)]">
                  {item.label}
                </Link>) : (<span className="font-semibold text-[var(--primary)]">{item.label}</span>)}
            </span>))}
        </nav>

        <div className="mt-5 max-w-3xl">
          <p className="text-[11px] font-black uppercase tracking-[0.28em] text-[var(--primary)]">Store Page</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
            {subtitle}
          </p>
        </div>
      </div>
    </section>);
}
