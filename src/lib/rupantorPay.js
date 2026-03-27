const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
const IS_DEV = import.meta.env.DEV;
async function callVerifyPaymentAPI(payload) {
    if (IS_DEV) {
        return fetch("/rupantor-proxy/payment/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
    }
    return fetch(`${SUPABASE_URL}/functions/v1/smooth-responder`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ action: "verify-payment", payload }),
    });
}
export async function verifyRupantorPayment(transactionId) {
    try {
        const payload = { transaction_id: transactionId };
        const response = await callVerifyPaymentAPI(payload);
        const data = await response.json();
        if (data.status === "COMPLETED" || data.status === "PENDING") {
            return {
                success: true,
                status: data.status,
                fullname: data.fullname,
                email: data.email,
                amount: data.amount,
                transaction_id: data.transaction_id,
                trx_id: data.trx_id,
                currency: data.currency,
                payment_method: data.payment_method,
                metadata: data.metadata,
            };
        }
        return {
            success: false,
            status: data.status,
            error: data.message || "Payment verification failed",
        };
    }
    catch (error) {
        console.error("Rupantor Pay verification error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return {
            success: false,
            error: errorMessage,
        };
    }
}
