import { formatStatusLabel, getStatusStyles } from "../../lib/format";
export function StatusBadge({ status }) {
    return (<span className={`inline-flex rounded-xl px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] ${getStatusStyles(status)}`}>
      {formatStatusLabel(status)}
    </span>);
}
