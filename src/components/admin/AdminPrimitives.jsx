import { X } from "lucide-react";
export function AdminModal(props) {
    if (!props.open) {
        return null;
    }
    return (<div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/40 px-4 py-8 backdrop-blur-sm">
      <div className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xl md:p-6 ${props.widthClass || "max-w-4xl"}`}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">{props.title}</h2>
          <button type="button" onClick={props.onClose} className="admin-btn-secondary h-11 w-11 px-0">
            <X className="h-5 w-5"/>
          </button>
        </div>
        <div className="mt-5">{props.children}</div>
      </div>
    </div>);
}
