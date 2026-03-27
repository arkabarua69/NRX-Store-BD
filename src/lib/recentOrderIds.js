const RECENT_ORDERS_KEY = "diamondbd-recent-orders";
export function storeRecentOrderId(orderId) {
    if (typeof window === "undefined") {
        return;
    }
    const existing = getRecentOrderIds().filter((id) => id !== orderId);
    const next = [orderId, ...existing].slice(0, 5);
    window.localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(next));
}
function getRecentOrderIds() {
    if (typeof window === "undefined") {
        return [];
    }
    const raw = window.localStorage.getItem(RECENT_ORDERS_KEY);
    if (!raw) {
        return [];
    }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
    }
    catch {
        return [];
    }
}
