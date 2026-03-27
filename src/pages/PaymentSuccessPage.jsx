import { CheckCircle2, LoaderCircle, MessageCircle, Search } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/common/PageHeader";
import { Seo } from "../components/common/Seo";
import { useSettings } from "../hooks/useSettings";
import { DEFAULT_OG_IMAGE } from "../lib/seo";
import { supabase } from "../lib/supabase";
export function PaymentSuccessPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { settings } = useSettings();
    const [loading, setLoading] = useState(true);
    const [verified, setVerified] = useState(false);
    const siteName = settings.site_name || "NRX Store";
    const transactionId = searchParams.get("transactionId");
    const paymentMethod = searchParams.get("paymentMethod");
    const paymentAmount = searchParams.get("paymentAmount");
    const status = searchParams.get("status");
    const whatsappNumber = settings.whatsapp_number || "+8809638089695";
    const whatsappHref = `https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}`;
    const copy = {
        pageTitle: "Payment Successful",
        pageSubtitle: "Your payment is being verified and your order is moving into processing.",
        home: "Home",
        verifying: "Verifying payment...",
        verified: "Payment verified successfully",
        failed: "Payment could not be verified",
        help: "WhatsApp Support",
        track: "Track Order",
        backHome: "Back Home",
        deliveryHint: "Your order status will appear in the tracker shortly.",
    };
    useEffect(() => {
        async function verifyPayment() {
            if (!transactionId) {
                toast.error("No transaction ID found.");
                setLoading(false);
                return;
            }
            try {
                const { verifyRupantorPayment } = await import("../lib/rupantorPay");
                const result = await verifyRupantorPayment(transactionId);
                if (result.success && (result.status === "COMPLETED" || result.status === "PENDING")) {
                    await supabase
                        .from("orders")
                        .update({
                        status: result.status === "COMPLETED" ? "paid" : "pending",
                        payment_txnid: result.trx_id || transactionId,
                        updated_at: new Date().toISOString(),
                    })
                        .eq("payment_txnid", transactionId);
                    setVerified(true);
                    toast.success(copy.verified);
                }
                else {
                    toast.error(copy.failed);
                }
            }
            catch {
                toast.error(copy.failed);
            }
            finally {
                setLoading(false);
            }
        }
        void verifyPayment();
    }, [copy.failed, copy.verified, transactionId]);
    return (<div className="pb-16">
      <Seo title={`${copy.pageTitle} - ${siteName}`} description={copy.pageSubtitle} canonicalPath="/payment/success" image={DEFAULT_OG_IMAGE}/>
      <PageHeader title={copy.pageTitle} subtitle={copy.pageSubtitle} breadcrumb={[
            { label: copy.home, href: "/" },
            { label: copy.pageTitle },
        ]}/>

      <section className="section-shell py-8 sm:py-10">
        <div className="mx-auto max-w-3xl rounded-[32px] border border-slate-200 bg-white p-6 text-center shadow-[0_28px_70px_rgba(15,23,42,0.06)] sm:p-10">
          {loading ? (<>
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-50 text-[var(--primary)] shadow-[0_18px_35px_rgba(79,70,229,0.12)]">
                <LoaderCircle className="h-10 w-10 animate-spin"/>
              </div>
              <p className="section-kicker mt-8">Verification</p>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                {copy.verifying}
              </h2>
            </>) : verified ? (<>
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-[0_18px_35px_rgba(16,185,129,0.14)]">
                <CheckCircle2 className="h-10 w-10"/>
              </div>
              <p className="section-kicker mt-8">Payment Status</p>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                {copy.verified}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                {copy.deliveryHint}
              </p>
            </>) : (<>
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 shadow-[0_18px_35px_rgba(79,70,229,0.14)]">
                <MessageCircle className="h-10 w-10"/>
              </div>
              <p className="section-kicker mt-8">Payment Status</p>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                {copy.failed}
              </h2>
            </>)}

          <div className="mt-8 rounded-[24px] border border-slate-200 bg-[linear-gradient(180deg,#eef2ff,#ffffff)] p-5 text-left shadow-[0_16px_34px_rgba(15,23,42,0.05)]">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              {"Transaction Details"}
            </p>
            <div className="mt-4 space-y-3 text-sm">
              {transactionId ? (<div className="flex items-center justify-between gap-4">
                  <span className="text-slate-500">{"Transaction ID"}</span>
                  <span className="font-semibold text-slate-950">{transactionId}</span>
                </div>) : null}
              {paymentMethod ? (<div className="flex items-center justify-between gap-4">
                  <span className="text-slate-500">{"Payment Method"}</span>
                  <span className="font-semibold text-slate-950">{paymentMethod.toUpperCase()}</span>
                </div>) : null}
              {paymentAmount ? (<div className="flex items-center justify-between gap-4">
                  <span className="text-slate-500">{"Amount"}</span>
                  <span className="font-semibold text-slate-950">৳{paymentAmount}</span>
                </div>) : null}
              {status ? (<div className="flex items-center justify-between gap-4">
                  <span className="text-slate-500">{"Status"}</span>
                  <span className="font-semibold text-slate-950">{status}</span>
                </div>) : null}
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <button type="button" onClick={() => navigate("/track")} className="btn-primary">
              <Search className="h-4 w-4"/>
              {copy.track}
            </button>
            <button type="button" onClick={() => navigate("/")} className="btn-outline">
              {copy.backHome}
            </button>
            {!verified ? (<a href={whatsappHref} target="_blank" rel="noreferrer" className="btn-outline">
                <MessageCircle className="h-4 w-4"/>
                {copy.help}
              </a>) : null}
          </div>
        </div>
      </section>
    </div>);
}
