export function formatCurrency(value) {
    return `৳${new Intl.NumberFormat("en-BD").format(value)}`;
}
export function calculateDiscountPercentage(oldPrice, price) {
    return Math.round(((oldPrice - price) / oldPrice) * 100);
}
export function formatDateTime(value) {
    if (!value) {
        return "Pending";
    }
    return new Intl.DateTimeFormat("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(value));
}
export function formatStatusLabel(status) {
    return status
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}
export function getStatusStyles(status) {
    if (["complete", "paid", "payment_received", "delivered", "refunded"].includes(status)) {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    if (["topup_in_progress", "payment_initiated", "initiated", "processing"].includes(status)) {
        return "bg-blue-50 text-blue-700 ring-1 ring-blue-200";
    }
    if (["pending"].includes(status)) {
        return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    }
    if (["payment_failed", "failed", "fulfillment_failed"].includes(status)) {
        return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
    }
    return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
}
