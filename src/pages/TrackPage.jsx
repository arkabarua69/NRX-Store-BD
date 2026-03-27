import confetti from "canvas-confetti";
import { LoaderCircle, RefreshCcw, Search, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { CopyButton } from "../components/common/CopyButton";
import { EmptyState } from "../components/common/EmptyState";
import { OrderTimeline } from "../components/common/OrderTimeline";
import { PageHeader } from "../components/common/PageHeader";
import { Seo } from "../components/common/Seo";
import { StatusBadge } from "../components/common/StatusBadge";
import { useOrders } from "../hooks/useOrders";
import { useSettings } from "../hooks/useSettings";
import { formatCurrency, formatDateTime, formatStatusLabel } from "../lib/format";
import { DEFAULT_OG_IMAGE } from "../lib/seo";
import { hasSupabaseEnv, supabase } from "../lib/supabase";
import { mapOrderRow } from "../lib/supabaseMappers";
function buildWhatsAppHref(number, siteName) {
    const digitsOnly = number.replace(/[^\d]/g, "");
    const message = encodeURIComponent(`Hi! I need help with my ${siteName} order.`);
    return `https://wa.me/${digitsOnly}?text=${message}`;
}
function triggerConfetti() {
    void confetti({
        particleCount: 140,
        spread: 84,
        origin: { y: 0.6 },
        colors: ["#4f46e5", "#818cf8", "#22c55e", "#f59e0b"],
    });
}
function SearchForm(props) {
    const [query, setQuery] = useState(props.initialQuery);
    return (<form onSubmit={(event) => {
            event.preventDefault();
            void props.onSearch(query);
        }} className="flex flex-col gap-3 sm:flex-row">
      <input id="orderId" name="orderId" value={query} onChange={(event) => setQuery(event.target.value)} className="input-shell flex-1" placeholder={props.placeholder}/>
      <button type="submit" className="btn-primary min-w-[170px]" disabled={props.loading}>
        {props.loading ? (<>
            <LoaderCircle className="h-4 w-4 animate-spin"/>
            {props.buttonText}
          </>) : (<>
            <Search className="h-4 w-4"/>
            {props.buttonText}
          </>)}
      </button>
    </form>);
}
export function TrackPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { fetchOrderByOrderId, loading } = useOrders();
    const { settings } = useSettings();
    const siteName = settings.site_name || "NRX Store";
    const urlOrderId = searchParams.get("id") || searchParams.get("orderId") || "";
    const [order, setOrder] = useState(null);
    const [error, setError] = useState(null);
    const [hasSearched, setHasSearched] = useState(Boolean(urlOrderId));
    const deliveredNotifications = useRef(new Set());
    const deliveryMinutes = settings.delivery_time_minutes || "5";
    const whatsappNumber = settings.whatsapp_number || "+8809638089695";
    const whatsappHref = buildWhatsAppHref(whatsappNumber, siteName);
    const copy = useMemo(() => ({
        title: "Track Your Order",
        subtitle: "Use your order ID to view payment, processing, and delivery status.",
        home: "Home",
        track: "Track",
        searchPlaceholder: "Enter your Order ID (e.g. FD-20250325-1234)",
        searchButton: "Track Order",
        details: "Order Details",
        player: "Player",
        package: "Package",
        amount: "Amount",
        payment: "Payment",
        orderedAt: "Ordered At",
        timeline: "Delivery Timeline",
        refresh: "Refresh",
        deliveredTitle: "Delivery Completed",
        deliveredBody: "Your order has been delivered successfully.",
        failedTitle: "This order needs manual attention",
        failedBody: "Please contact WhatsApp support for a quick resolution.",
        pendingTitle: `Estimated delivery within ${deliveryMinutes} minutes`,
        needHelp: "Need help?",
        notFoundTitle: "Order not found",
        notFoundBody: "Check the order ID and try again.",
        emptyTitle: "Waiting for your live update",
        emptyBody: "Once we find your order, this page stays in sync in real time.",
        supportBody: "This tracker only needs your order ID, never your password. Message us on WhatsApp if needed.",
        supportButton: "WhatsApp Support",
        genericError: "Unable to fetch the order status.",
        enterOrderId: "Please enter an order ID.",
    }), [deliveryMinutes]);
    const lookupOrder = useCallback(async (orderId) => {
        const trimmedOrderId = orderId.trim();
        if (!trimmedOrderId) {
            setOrder(null);
            setError(copy.enterOrderId);
            setHasSearched(true);
            return;
        }
        try {
            setError(null);
            setHasSearched(true);
            const fetchedOrder = await fetchOrderByOrderId(trimmedOrderId);
            setOrder(fetchedOrder);
        }
        catch (lookupError) {
            setOrder(null);
            setError(lookupError instanceof Error ? lookupError.message : copy.genericError);
        }
    }, [copy.enterOrderId, copy.genericError, fetchOrderByOrderId]);
    useEffect(() => {
        if (!urlOrderId.trim()) {
            return;
        }
        const timer = window.setTimeout(() => {
            void lookupOrder(urlOrderId);
        }, 0);
        return () => {
            window.clearTimeout(timer);
        };
    }, [lookupOrder, urlOrderId]);
    useEffect(() => {
        if (!order || order.status !== "delivered") {
            return;
        }
        deliveredNotifications.current.add(order.orderId);
    }, [order]);
    useEffect(() => {
        if (!order?.orderId || !hasSupabaseEnv) {
            return;
        }
        const channel = supabase
            .channel(`order-updates-${order.orderId}`)
            .on("postgres_changes", {
            event: "UPDATE",
            schema: "public",
            table: "orders",
            filter: `order_id=eq.${order.orderId}`,
        }, (payload) => {
            const nextOrder = mapOrderRow(payload.new);
            setOrder(nextOrder);
            if (nextOrder.status === "delivered" && !deliveredNotifications.current.has(nextOrder.orderId)) {
                deliveredNotifications.current.add(nextOrder.orderId);
                triggerConfetti();
                toast.success("Your order has been delivered.");
            }
        })
            .subscribe();
        return () => {
            void supabase.removeChannel(channel);
        };
    }, [order?.orderId]);
    async function handleSearch(query) {
        const trimmedQuery = query.trim();
        if (!trimmedQuery) {
            setOrder(null);
            setError(copy.enterOrderId);
            setHasSearched(true);
            return;
        }
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set("id", trimmedQuery);
        setSearchParams(nextParams, { replace: true });
    }
    async function handleRefresh() {
        if (!order) {
            return;
        }
        await lookupOrder(order.orderId);
    }
    const activeOrder = urlOrderId ? order : null;
    const errorText = error || "";
    const showNotFoundCard = hasSearched && !loading && !activeOrder && (!errorText || errorText.toLowerCase().includes("not found"));
    const showGenericError = hasSearched &&
        !loading &&
        !activeOrder &&
        Boolean(errorText) &&
        !errorText.toLowerCase().includes("not found");
    const showPendingSupport = activeOrder && ["pending", "paid", "processing"].includes(activeOrder.status);
    return (<div className="pb-16">
      <Seo title={`${copy.title} - ${siteName}`} description={copy.subtitle} canonicalPath="/track" image={DEFAULT_OG_IMAGE}/>
      <PageHeader title={copy.title} subtitle={copy.subtitle} breadcrumb={[
            { label: copy.home, href: "/" },
            { label: copy.track },
        ]}/>

      <section className="section-shell py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)] sm:p-8">
            <div className="rounded-[28px] border border-indigo-100 bg-[linear-gradient(180deg,#eef2ff,#ffffff)] p-5 text-center sm:p-6">
              <span className="inline-flex rounded-full bg-white px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)] shadow-sm">
                Live Tracker
              </span>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950">{copy.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{copy.subtitle}</p>
            </div>

            <div className="mt-6">
              <SearchForm key={urlOrderId || "track-query"} initialQuery={urlOrderId} loading={loading} onSearch={handleSearch} placeholder={copy.searchPlaceholder} buttonText={copy.searchButton}/>

              {loading ? (<div className="mt-8 rounded-[24px] border border-slate-200 bg-[linear-gradient(180deg,#eef2ff,#ffffff)] px-6 py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-[var(--primary)] shadow-[0_12px_28px_rgba(79,70,229,0.12)]">
                    <LoaderCircle className="h-6 w-6 animate-spin"/>
                  </div>
                </div>) : null}

              {showGenericError ? (<div className="mt-8 rounded-[24px] border border-indigo-200 bg-indigo-50 px-5 py-4 text-sm text-indigo-700">
                  {error}
                </div>) : null}

              {!loading && activeOrder ? (<div className="mt-8 space-y-8">
                  <div className="rounded-[24px] border border-slate-200 bg-[linear-gradient(180deg,#eef2ff,#ffffff)] p-5 shadow-[0_16px_34px_rgba(15,23,42,0.05)]">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{copy.details}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <h3 className="text-2xl font-black text-slate-950">{activeOrder.orderId}</h3>
                          <CopyButton text={activeOrder.orderId}/>
                        </div>
                      </div>
                      <StatusBadge status={activeOrder.status}/>
                    </div>

                    <div className="mt-6 space-y-3 text-sm">
                      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                        <span className="text-slate-500">{copy.player}</span>
                        <span className="text-right font-semibold text-slate-950">
                          {activeOrder.playerUid} ({activeOrder.playerServer})
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                        <span className="text-slate-500">{copy.package}</span>
                        <span className="text-right font-semibold text-slate-950">
                          {activeOrder.diamonds} Diamonds
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                        <span className="text-slate-500">{copy.amount}</span>
                        <span className="text-right font-semibold text-slate-950">{formatCurrency(activeOrder.amountBdt)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                        <span className="text-slate-500">{copy.payment}</span>
                        <span className="text-right font-semibold text-slate-950">{formatStatusLabel(activeOrder.paymentMethod)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-slate-500">{copy.orderedAt}</span>
                        <span className="text-right font-semibold text-slate-950">{formatDateTime(activeOrder.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_16px_34px_rgba(15,23,42,0.05)] sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{copy.timeline}</p>
                        <h3 className="mt-2 text-2xl font-black text-slate-950">{formatStatusLabel(activeOrder.status)}</h3>
                      </div>
                      <button type="button" onClick={handleRefresh} className="btn-outline">
                        <RefreshCcw className="h-4 w-4"/>
                        {copy.refresh}
                      </button>
                    </div>
                    <div className="mt-6">
                      <OrderTimeline order={activeOrder}/>
                    </div>
                  </div>
                </div>) : null}

              {!loading && !activeOrder && !showGenericError && !showNotFoundCard ? (<div className="mt-8">
                  <EmptyState icon={ShieldCheck} title={copy.emptyTitle} message={copy.emptyBody}/>
                </div>) : null}

              {showNotFoundCard ? (<div className="mt-8">
                  <EmptyState icon={Search} title={copy.notFoundTitle} message={copy.notFoundBody}/>
                </div>) : null}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">{copy.needHelp}</p>
              <p className="mt-4 text-sm leading-7 text-slate-600">{copy.supportBody}</p>
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="btn-primary mt-5 w-full">
                {copy.supportButton}
              </a>
            </div>

            {activeOrder?.status === "delivered" ? (<div className="rounded-[28px] border border-emerald-200 bg-emerald-50 p-6 shadow-[0_18px_40px_rgba(16,185,129,0.10)]">
                <p className="text-lg font-black text-emerald-700">{copy.deliveredTitle}</p>
                <p className="mt-3 text-sm leading-7 text-emerald-700/80">{copy.deliveredBody}</p>
              </div>) : null}

            {activeOrder?.status === "failed" ? (<div className="rounded-[28px] border border-indigo-200 bg-indigo-50 p-6 shadow-[0_18px_40px_rgba(79,70,229,0.10)]">
                <p className="text-lg font-black text-indigo-700">{copy.failedTitle}</p>
                <p className="mt-3 text-sm leading-7 text-indigo-700/80">{copy.failedBody}</p>
              </div>) : null}

            {showPendingSupport ? (<div className="rounded-[28px] border border-amber-200 bg-amber-50 p-6 shadow-[0_18px_40px_rgba(245,158,11,0.08)]">
                <p className="text-lg font-black text-amber-700">{copy.pendingTitle}</p>
              </div>) : null}
          </aside>
        </div>
      </section>
    </div>);
}
