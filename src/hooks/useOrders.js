import { useCallback, useState } from "react";
import { storeRecentOrderId } from "../lib/recentOrderIds";
import { ensureSupabasePublicDataReady, hasSupabaseEnv, supabase } from "../lib/supabase";
import { mapOrderRow } from "../lib/supabaseMappers";
function generateOrderId() {
    const now = new Date();
    const date = now.toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `FD-${date}-${rand}`;
}
async function createOrderDirect(input) {
    const orderId = generateOrderId();
    const { data: order, error: insertError } = await supabase
        .from("orders")
        .insert({
        order_id: orderId,
        category_id: input.categoryId || null,
        category_name: input.categoryName || null,
        category_slug: input.categorySlug || null,
        player_uid: input.playerUid,
        player_server: input.playerServer,
        player_name: input.playerName || null,
        package_id: input.packageId,
        package_name: input.packageName,
        diamonds: input.diamonds,
        bonus_diamonds: input.bonusDiamonds,
        amount_bdt: input.amountBdt,
        payment_method: input.paymentMethod,
        payment_phone: input.paymentPhone || null,
        payment_txnid: input.paymentTxnId || null,
        customer_email: input.customerEmail || null,
        account_details: input.accountDetails || {},
        status: "pending",
    })
        .select("*")
        .single();
    if (insertError) {
        throw new Error(insertError.message);
    }
    return { order: mapOrderRow(order), redirectUrl: null };
}
export function useOrders() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const createOrder = useCallback(async (input) => {
        if (!hasSupabaseEnv) {
            throw new Error("Supabase is not configured.");
        }
        setLoading(true);
        setError(null);
        try {
            // Skip edge function, use direct DB insert (avoids CORS issues in dev)
            const result = await createOrderDirect(input);
            storeRecentOrderId(result.order.orderId);
            setLoading(false);
            return result;
        }
        catch (createError) {
            const message = createError instanceof Error ? createError.message : "Unable to create the order.";
            setError(message);
            setLoading(false);
            throw new Error(message);
        }
    }, []);
    const fetchOrderByOrderId = useCallback(async (orderId) => {
        if (!hasSupabaseEnv || !(await ensureSupabasePublicDataReady())) {
            throw new Error("Supabase is not configured.");
        }
        setLoading(true);
        setError(null);
        try {
            const { data, error: queryError } = await supabase
                .from("orders")
                .select("*")
                .eq("order_id", orderId.trim())
                .maybeSingle();
            if (queryError)
                throw new Error(queryError.message);
            if (!data)
                throw new Error("Order not found. Please check your order ID and try again.");
            const order = mapOrderRow(data);
            storeRecentOrderId(order.orderId);
            setLoading(false);
            return order;
        }
        catch (fetchError) {
            const message = fetchError instanceof Error ? fetchError.message : "Unable to fetch the order.";
            setError(message);
            setLoading(false);
            throw new Error(message);
        }
    }, []);
    return { createOrder, fetchOrderByOrderId, loading, error };
}
