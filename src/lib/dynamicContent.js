import { siteCopy } from "../content/siteCopy";
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parseJsonValue(value) {
    if (!value) {
        return null;
    }
    try {
        return JSON.parse(value);
    }
    catch {
        return null;
    }
}
function pickString(value, fallback) {
    return typeof value === "string" && value.trim() ? value : fallback;
}
function buildDefaultNavigationContent(language) {
    const copy = siteCopy[language];
    return {
        brandTagline: "Free Fire Top Up",
        nav: {
            home: copy.nav.home,
            topup: copy.nav.topup,
            track: copy.nav.track,
            blog: copy.nav.blog,
            contact: copy.nav.contact,
        },
        buttons: {
            topUpNow: copy.buttons.topUpNow,
            trackOrder: copy.buttons.trackOrder,
            adminLogin: copy.buttons.adminLogin,
            enterDashboard: copy.buttons.enterDashboard,
            backToSite: copy.buttons.backToSite,
        },
    };
}
function normalizeNavigationContent(raw, fallback) {
    if (!isRecord(raw)) {
        return fallback;
    }
    const nav = isRecord(raw.nav) ? raw.nav : {};
    const buttons = isRecord(raw.buttons) ? raw.buttons : {};
    return {
        brandTagline: pickString(raw.brandTagline, fallback.brandTagline),
        nav: {
            home: pickString(nav.home, fallback.nav.home),
            topup: pickString(nav.topup, fallback.nav.topup),
            track: pickString(nav.track, fallback.nav.track),
            blog: pickString(nav.blog, fallback.nav.blog),
            contact: pickString(nav.contact, fallback.nav.contact),
        },
        buttons: {
            topUpNow: pickString(buttons.topUpNow, fallback.buttons.topUpNow),
            trackOrder: pickString(buttons.trackOrder, fallback.buttons.trackOrder),
            adminLogin: pickString(buttons.adminLogin, fallback.buttons.adminLogin),
            enterDashboard: pickString(buttons.enterDashboard, fallback.buttons.enterDashboard),
            backToSite: pickString(buttons.backToSite, fallback.buttons.backToSite),
        },
    };
}
export function getNavigationContent(settings, language) {
    const fallback = buildDefaultNavigationContent(language);
    return normalizeNavigationContent(parseJsonValue(settings.navigation_content_json), {
        ...fallback,
        brandTagline: settings.site_tagline || fallback.brandTagline,
    });
}
function stringifySettingJson(value) {
    return JSON.stringify(value, null, 2);
}
export const defaultNavigationContentJson = stringifySettingJson(buildDefaultNavigationContent("en"));
