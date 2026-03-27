export function EmptyState({ icon: Icon, title, message, action }) {
    return (<div className="panel-shell-soft border-dashed border-slate-200 bg-white px-5 py-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary-ghost)] text-[var(--primary)]">
        <Icon className="h-7 w-7"/>
      </div>
      <h3 className="mt-4 text-xl font-black text-[var(--text-primary)]">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">{message}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>);
}
