import { Copy, Check } from "lucide-react";
import { useState } from "react";
export function CopyButton({ text, className = "" }) {
    const [copied, setCopied] = useState(false);
    async function handleCopy() {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
    }
    return (<button type="button" onClick={() => void handleCopy()} className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)] ${className}`}>
      {copied ? <Check className="h-3.5 w-3.5"/> : <Copy className="h-3.5 w-3.5"/>}
      {copied ? "Copied" : "Copy"}
    </button>);
}
