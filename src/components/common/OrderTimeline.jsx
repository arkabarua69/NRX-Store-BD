import { motion } from "framer-motion";
import { formatDateTime } from "../../lib/format";
function buildTimeline(order) {
    const paymentConfirmed = ["paid", "processing", "delivered", "refunded"].includes(order.status);
    const isProcessing = ["paid", "processing"].includes(order.status);
    const delivered = order.status === "delivered" || Boolean(order.deliveredAt);
    const failed = order.status === "failed";
    const steps = [
        {
            id: "placed",
            title: "\uD83D\uDCCB Order Placed",
            description: "We received your order and added it to our delivery queue.",
            time: order.createdAt,
            state: "completed",
        },
        {
            id: "paid",
            title: "\uD83D\uDCB3 Payment Confirmed",
            description: "Your payment has been verified successfully.",
            time: paymentConfirmed ? order.updatedAt : null,
            state: paymentConfirmed ? "completed" : "upcoming",
        },
        {
            id: "processing",
            title: "\u2699\uFE0F Processing",
            description: "Our team is preparing your diamond delivery right now.",
            time: delivered || isProcessing ? order.updatedAt : null,
            state: delivered ? "completed" : isProcessing ? "active" : "upcoming",
        },
        {
            id: "delivered",
            title: "\uD83D\uDC8E Diamonds Delivered",
            description: "Your diamonds have been delivered to your Free Fire account.",
            time: order.deliveredAt,
            state: delivered ? "completed" : "upcoming",
        },
    ];
    if (failed) {
        steps.push({
            id: "failed",
            title: "\u274C Failed",
            description: "This order needs manual attention from support.",
            time: order.updatedAt,
            state: "failed",
        });
    }
    return steps;
}
function getTimelineLineClass(state) {
    if (state === "completed")
        return "bg-emerald-200";
    if (state === "failed")
        return "bg-rose-200";
    if (state === "active")
        return "bg-indigo-200";
    return "bg-slate-200";
}
function getTimelineCardClass(state) {
    if (state === "completed")
        return "border-emerald-200 bg-emerald-50/70";
    if (state === "failed")
        return "border-rose-200 bg-rose-50";
    if (state === "active")
        return "border-indigo-200 bg-indigo-50/80";
    return "border-[var(--border)] bg-white";
}
function TimelineMarker({ state }) {
    if (state === "completed") {
        return <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-lg font-bold text-white shadow-sm">{"\u2713"}</span>;
    }
    if (state === "active") {
        return (<span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--primary)] bg-white shadow-[0_10px_24px_rgba(79,70,229,0.12)]">
        <span className="status-dot h-3.5 w-3.5 rounded-full bg-[var(--primary)]"/>
      </span>);
    }
    if (state === "failed") {
        return <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500 text-lg font-bold text-white shadow-sm">!</span>;
    }
    return <span className="h-10 w-10 rounded-full border-2 border-slate-200 bg-slate-50"/>;
}
export function OrderTimeline({ order }) {
    const timeline = buildTimeline(order);
    return (<div className="space-y-5">
      {timeline.map((step, index) => (<motion.div key={step.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.25, delay: index * 0.05 }} className="flex gap-4">
          <div className="flex flex-col items-center">
            <TimelineMarker state={step.state}/>
            {index < timeline.length - 1 ? <span className={`mt-2 h-full w-px flex-1 ${getTimelineLineClass(step.state)}`}/> : null}
          </div>
          <div className={`flex-1 rounded-[24px] border p-4 shadow-[0_12px_28px_rgba(15,23,42,0.04)] ${getTimelineCardClass(step.state)}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold text-[var(--text-primary)]">{step.title}</p>
              <span className="text-xs font-semibold text-[var(--text-secondary)]">{formatDateTime(step.time)}</span>
            </div>
            <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">{step.description}</p>
          </div>
        </motion.div>))}
    </div>);
}
