import { X } from "lucide-react";
export function ConfirmationDialog(props) {
    if (!props.open) {
        return null;
    }
    return (<div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/45 px-4 py-8">
      <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl md:p-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{props.title}</h2>
          <button type="button" onClick={props.onCancel} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]">
            <X className="h-5 w-5"/>
          </button>
        </div>

        <p className="mt-4 text-[var(--text-secondary)]">{props.message}</p>

        {props.children && <div className="mt-4">{props.children}</div>}

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={props.onCancel} className="flex-1 rounded-lg border border-[var(--border)] px-4 py-2.5 font-medium text-[var(--text-secondary)] transition hover:bg-slate-50">
            {props.cancelText || "Cancel"}
          </button>
          <button type="button" onClick={props.onConfirm} className={`flex-1 rounded-lg px-4 py-2.5 font-medium text-white transition ${props.isDangerous
            ? "bg-rose-600 hover:bg-rose-700"
            : "bg-[var(--primary)] hover:opacity-90"}`}>
            {props.confirmText || "Confirm"}
          </button>
        </div>
      </div>
    </div>);
}
