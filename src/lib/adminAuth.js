const ADMIN_AUTH_KEY = "admin_auth";
export function isAdminAuthenticated() {
    if (typeof window === "undefined") {
        return false;
    }
    return window.sessionStorage.getItem(ADMIN_AUTH_KEY) === "true";
}
export function setAdminAuthenticated(value) {
    if (typeof window === "undefined") {
        return;
    }
    if (value) {
        window.sessionStorage.setItem(ADMIN_AUTH_KEY, "true");
        return;
    }
    window.sessionStorage.removeItem(ADMIN_AUTH_KEY);
}
