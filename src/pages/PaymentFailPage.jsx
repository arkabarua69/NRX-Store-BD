import { AlertTriangle, MessageCircle, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/common/PageHeader";
import { Seo } from "../components/common/Seo";
import { useSettings } from "../hooks/useSettings";
import { DEFAULT_OG_IMAGE } from "../lib/seo";
export function PaymentFailPage() {
    const [searchParams] = useSearchParams();
    const { settings } = useSettings();
    const siteName = settings.site_name || "NRX Store";
    const reason = searchParams.get("reason") || "Your payment was not completed.";
    const whatsappNumber = settings.whatsapp_number || "+8809638089695";
    const whatsappHref = `https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}`;
    const copy = {
        pageTitle: "Payment Not Completed",
        pageSubtitle: "Try again now or reach support for quick help.",
        home: "Home",
        retry: "Try Again",
        support: "WhatsApp Support",
        toast: "Payment was not completed.",
    };
    useEffect(() => {
        toast.error(copy.toast);
    }, [copy.toast]);
    return (<div className="pb-16">
      <Seo title={`${copy.pageTitle} - ${siteName}`} description={copy.pageSubtitle} canonicalPath="/payment/fail" image={DEFAULT_OG_IMAGE}/>
      <PageHeader title={copy.pageTitle} subtitle={copy.pageSubtitle} breadcrumb={[
            { label: copy.home, href: "/" },
            { label: copy.pageTitle },
        ]}/>

      <section className="section-shell py-8 sm:py-10">
        <div className="mx-auto max-w-3xl rounded-[32px] border border-indigo-200 bg-[linear-gradient(180deg,#eef2ff,#ffffff)] p-6 text-center shadow-[0_28px_70px_rgba(79,70,229,0.08)] sm:p-10">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 shadow-[0_18px_35px_rgba(79,70,229,0.14)]">
            <AlertTriangle className="h-10 w-10"/>
          </div>
          <p className="section-kicker mt-8">Payment Status</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            {copy.pageTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            {reason}
          </p>

          <div className="mt-8 rounded-[24px] border border-slate-200 bg-white p-5 text-left shadow-[0_16px_34px_rgba(15,23,42,0.05)]">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              What to do next
            </p>
            <div className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
              <p>1. Retry checkout with the same package.</p>
              <p>2. If money was deducted, send your transaction details on WhatsApp.</p>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/topup" className="btn-primary">
              <RotateCcw className="h-4 w-4"/>
              {copy.retry}
            </Link>
            <a href={whatsappHref} target="_blank" rel="noreferrer" className="btn-outline">
              <MessageCircle className="h-4 w-4"/>
              {copy.support}
            </a>
          </div>
        </div>
      </section>
    </div>);
}
