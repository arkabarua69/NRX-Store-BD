export const FREE_FIRE_UID_MIN_LENGTH = 6;
export const FREE_FIRE_UID_MAX_LENGTH = 12;
export function sanitizeFreeFireUid(value) {
    return String(value || "").replace(/[^\d]/g, "").trim();
}
export function validateFreeFireUid(value) {
    const uid = sanitizeFreeFireUid(value);
    if (!uid) {
        return "Please enter a Free Fire UID.";
    }
    if (!/^\d+$/.test(uid)) {
        return "UID must contain numbers only.";
    }
    if (uid.length < FREE_FIRE_UID_MIN_LENGTH || uid.length > FREE_FIRE_UID_MAX_LENGTH) {
        return `UID must be between ${FREE_FIRE_UID_MIN_LENGTH} and ${FREE_FIRE_UID_MAX_LENGTH} digits.`;
    }
    return null;
}
export async function verifyFreeFireUid(uid, signal) {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || (import.meta.env.DEV ? "http://localhost:3000" : "");
    const requestUrl = `${apiBaseUrl.replace(/\/$/, "")}/api/free-fire/verify-uid`;
    const response = await fetch(apiBaseUrl ? requestUrl : "/api/free-fire/verify-uid", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ uid: sanitizeFreeFireUid(uid) }),
        signal,
    });
    const payload = (await response.json().catch(() => null));
    if (!payload || typeof payload !== "object") {
        throw new Error("Verification service unavailable. Try again later.");
    }
    if (payload.success && payload.player && typeof payload.player === "object") {
        payload.player.uid = sanitizeFreeFireUid(payload.player.uid || uid);
    }
    return payload;
}
