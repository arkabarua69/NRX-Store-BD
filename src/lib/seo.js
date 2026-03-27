export const SITE_URL = "https://diamondbd.com";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-banner.svg`;
export function buildCanonicalUrl(pathname) {
    if (!pathname || pathname === "/") {
        return SITE_URL;
    }
    return `${SITE_URL}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}
