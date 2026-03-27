import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CopyButton } from "../common/CopyButton";
import { formatCurrency, formatStatusLabel, getStatusStyles } from "../../lib/format";
function buildFriendlyStatus(order) {
    if (order.status === "delivered") {
        return "Delivered";
    }
    if (order.status === "paid") {
        return "Payment confirmed";
    }
    if (order.status === "pending") {
        return "Pending verification";
    }
    if (order.status === "failed") {
        return "Payment failed";
    }
    return "Processing";
}
function getSuccessCopy(order, deliveryMinutes) {
    if (order.status === "pending") {
        return {
            heading: "Order Submitted!",
            description: `We will verify your TrxID shortly and deliver within ${deliveryMinutes} minutes after confirmation.`,
        };
    }
    if (order.status === "paid") {
        return {
            heading: "Payment Confirmed!",
            description: "Your payment was verified successfully. Delivery has started and the tracker will update automatically.",
        };
    }
    if (order.status === "delivered") {
        return {
            heading: "Diamonds Delivered!",
            description: "Your order is complete and your account has already been topped up.",
        };
    }
    return {
        heading: "Payment Received!",
        description: `Your diamonds will be delivered within ${deliveryMinutes} minutes.`,
    };
}
function SuccessCheckmark() {
    return (<div className="animate-success-pop mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[var(--primary-ghost)] shadow-[0_20px_45px_var(--shadow-blue)]">
      <svg viewBox="0 0 64 64" className="h-20 w-20" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="23" className="checkmark-circle" stroke="var(--primary)" strokeWidth="4"/>
        <path d="M22 33.5L29 40.5L43 25.5" className="checkmark-path" stroke="var(--primary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>
      </svg>
    </div>);
}
export function OrderSuccessState({ order, deliveryMinutes, whatsappHref, onNewOrder, }) {
    const { heading, description } = getSuccessCopy(order, deliveryMinutes);
    const successText = {
        orderDetails: "Order Details",
        supportReference: "Support reference",
        player: "Player",
        package: "Package",
        amount: "Amount",
        payment: "Payment",
        diamonds: "Diamonds",
        uid: "UID",
        trackOrder: "Track My Order",
        newOrder: "New Order",
        needHelp: "Need help? Chat with us on WhatsApp",
    };
    const nextOrderHref = order.categorySlug ? `/topup/${order.categorySlug}` : "/topup";
    useEffect(() => {
        let mounted = true;
        void import("canvas-confetti").then(({ default: confetti }) => {
            if (!mounted) {
                return;
            }
            confetti({
                particleCount: 120,
                spread: 90,
                origin: { y: 0.65 },
                colors: ["#1a56db", "#3b82f6", "#93c5fd", "#f59e0b"],
            });
        });
        return () => {
            mounted = false;
        };
    }, [order.orderId]);
    return (<section className="section-shell py-12">
      <div className="surface-card overflow-hidden rounded-[32px] border border-indigo-100 bg-[linear-gradient(180deg,#eef2ff,#ffffff_28%)] p-8 md:p-12">
        <div className="mx-auto max-w-3xl text-center">
          <SuccessCheckmark />
          <h2 className="mt-8 text-4xl font-extrabold text-[var(--text-primary)]">{heading}</h2>
          <p className="mt-4 text-lg text-[var(--text-secondary)]">{description}</p>

          <div className="mt-10 rounded-[28px] border border-slate-200 bg-white p-6 text-left shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
            <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  {successText.orderDetails}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <p className="text-2xl font-bold text-[var(--text-primary)]">{order.orderId}</p>
                  <CopyButton text={order.orderId} className="text-[var(--primary)]"/>
                </div>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{successText.supportReference}: {order.id}</p>
              </div>
              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(order.status)}`}>
                {buildFriendlyStatus(order)}
              </span>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-[22px] bg-indigo-50/60 p-4">
                <p className="text-sm text-[var(--text-secondary)]">{successText.player}</p>
                <p className="mt-1 font-bold text-[var(--text-primary)]">
                  {order.playerName || "Player"} | {successText.uid}: {order.playerUid}
                </p>
              </div>
              <div className="rounded-[22px] bg-indigo-50/60 p-4">
                <p className="text-sm text-[var(--text-secondary)]">{successText.package}</p>
                <p className="mt-1 font-bold text-[var(--text-primary)]">{order.diamonds} {successText.diamonds}</p>
              </div>
              <div className="rounded-[22px] bg-indigo-50/60 p-4">
                <p className="text-sm text-[var(--text-secondary)]">{successText.amount}</p>
                <p className="mt-1 font-bold text-[var(--text-primary)]">{formatCurrency(order.amountBdt)}</p>
              </div>
              <div className="rounded-[22px] bg-indigo-50/60 p-4">
                <p className="text-sm text-[var(--text-secondary)]">{successText.payment}</p>
                <p className="mt-1 font-bold text-[var(--text-primary)]">
                  {formatStatusLabel(order.paymentMethod)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link to={`/track?id=${order.orderId}`} className="btn-primary">
              {successText.trackOrder}
            </Link>
            {onNewOrder ? (<button type="button" onClick={onNewOrder} className="btn-outline">
                {successText.newOrder}
              </button>) : (<Link to={nextOrderHref} className="btn-outline">
                {successText.newOrder}
              </Link>)}
          </div>

          <a href={whatsappHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] transition hover:text-[var(--primary-dark)]">
            {successText.needHelp} {"->"}
          </a>
        </div>
      </div>
    </section>);
}
