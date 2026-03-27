import { motion } from "framer-motion";
import { Check, Gem } from "lucide-react";
import { Link } from "react-router-dom";
import { calculateDiscountPercentage, formatCurrency } from "../../lib/format";
export function DiamondCard({ packageOption, selected = false, onSelect, href, ctaLabel = "Buy Now", compact = false, delay = 0, }) {
    const savings = calculateDiscountPercentage(packageOption.oldPrice, packageOption.price);
    const contentClassName = compact ? "p-5" : "flex h-full flex-col gap-3 p-5";
    const diamondsText = "Diamonds";
    const selectedText = "Selected";
    const mostPopularText = "Most Popular";
    const buyNowText = "Buy Now";
    const saveText = "Save";
    const finalCtaLabel = ctaLabel === "Buy Now" ? buyNowText : ctaLabel;
    const rootClassName = compact
        ? `relative block w-full cursor-pointer overflow-hidden rounded-2xl border bg-white text-left transition ${selected ? "border-[var(--primary)] bg-[var(--primary-ghost)] shadow-[0_0_0_2px_var(--primary)]" : "border-[var(--border)] hover:border-[var(--primary-light)]"}`
        : `relative flex h-full w-full overflow-hidden rounded-[22px] border bg-white text-left transition ${selected ? "border-transparent bg-[var(--primary-ghost)]" : "border-[var(--border)]"}`;
    const popularStyle = packageOption.popular && !compact
        ? {
            border: "2px solid transparent",
            backgroundImage: "linear-gradient(#eef2ff,#eef2ff), linear-gradient(135deg, #4f46e5, #818cf8)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
        }
        : undefined;
    const compactBody = (<div className="flex min-h-[58px] items-center gap-3 px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500">
        {selected ? <Check className="h-4 w-4"/> : <Gem className="h-4 w-4"/>}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{packageOption.name}</p>
          {packageOption.bonus ? <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">+{packageOption.bonus}</span> : null}
        </div>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{packageOption.diamonds} Diamonds</p>
      </div>

      <div className="shrink-0 text-right leading-tight">
        {packageOption.oldPrice > packageOption.price ? (<p className="text-[11px] text-slate-400 line-through">{formatCurrency(packageOption.oldPrice)}</p>) : null}
        <p className="text-sm font-semibold text-[var(--accent-gold)]">{formatCurrency(packageOption.price)}</p>
      </div>
    </div>);
    const cardBody = compact ? (compactBody) : (<div className={contentClassName}>
      <div className="flex items-start justify-between gap-3">
        <div>{packageOption.popular ? <div className="inline-flex rounded-full bg-[var(--primary)] px-3 py-1 text-xs font-semibold text-white">{mostPopularText}</div> : <div className="h-6"/>}</div>
        <div className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
          {saveText} {savings}%
        </div>
      </div>

      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-pale)] text-[var(--primary)]">
          {selected ? <Check className="h-6 w-6"/> : <Gem className="h-6 w-6"/>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            {packageOption.name}
          </p>
          <p className="mt-1 text-[26px] font-bold leading-none text-[var(--primary)]">{packageOption.diamonds}</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{diamondsText}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        {packageOption.bonus ? (<div className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{packageOption.bonus}</div>) : (<span />)}
        <div className="text-right">
          <p className="text-sm text-[var(--text-muted)] line-through">{formatCurrency(packageOption.oldPrice)}</p>
          <p className="text-xl font-bold text-[var(--accent-gold)]">{formatCurrency(packageOption.price)}</p>
        </div>
      </div>

      <span className="btn-primary mt-auto w-full justify-center">{href ? finalCtaLabel : selected ? selectedText : finalCtaLabel}</span>
    </div>);
    if (compact) {
        return href ? (<Link to={href} className={rootClassName}>
        {cardBody}
      </Link>) : (<button type="button" onClick={onSelect} className={rootClassName}>
        {cardBody}
      </button>);
    }
    return (<motion.article initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.35, delay }} whileHover={{ y: -6 }} className={packageOption.popular ? "md:scale-[1.02]" : ""}>
      {href ? (<Link to={href} className={rootClassName} style={popularStyle}>
          {cardBody}
        </Link>) : (<button type="button" onClick={onSelect} className={rootClassName} style={popularStyle}>
          {cardBody}
        </button>)}
    </motion.article>);
}
