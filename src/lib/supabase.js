import { createClient } from "@supabase/supabase-js";
const fallbackSupabaseUrl = "https://placeholder.supabase.co";
const fallbackSupabaseKey = "public-anon-key-placeholder";
const configuredSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || "";
const configuredSupabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    "").trim();
const supabaseEnabled = import.meta.env.VITE_SUPABASE_ENABLED === "false"
    ? false
    : Boolean(configuredSupabaseUrl && configuredSupabaseKey);
const supabaseUrl = configuredSupabaseUrl || fallbackSupabaseUrl;
const supabaseKey = configuredSupabaseKey || fallbackSupabaseKey;
export function getSupabaseStorageBaseUrl() {
    return configuredSupabaseUrl || "";
}
export const hasSupabaseEnv = supabaseEnabled;
export const hasValidSupabaseEnv = hasSupabaseEnv && /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(configuredSupabaseUrl);
export const supabase = createClient(supabaseUrl, supabaseKey);
let publicDataReadyCache = hasValidSupabaseEnv ? null : false;
let publicDataReadyPromise = null;
let hasWarnedAboutSupabaseReadFailure = false;
let sectionsTableReadyCache = hasValidSupabaseEnv ? null : false;
let sectionsTableReadyPromise = null;
let categoriesTableReadyCache = hasValidSupabaseEnv ? null : false;
let categoriesTableReadyPromise = null;
let contactsTableReadyCache = hasValidSupabaseEnv ? null : false;
let contactsTableReadyPromise = null;
let communityLinksTableReadyCache = hasValidSupabaseEnv ? null : false;
let communityLinksTableReadyPromise = null;
let siteAdsTableReadyCache = hasValidSupabaseEnv ? null : false;
let siteAdsTableReadyPromise = null;
let bannersTableReadyCache = hasValidSupabaseEnv ? null : false;
let bannersTableReadyPromise = null;
function warnAboutSupabaseReadFailure() {
    if (hasWarnedAboutSupabaseReadFailure) {
        return;
    }
    hasWarnedAboutSupabaseReadFailure = true;
    if (import.meta.env.DEV) {
        console.warn("DiamondBD: Supabase public tables are unavailable. Falling back to local/default content.");
    }
}
export async function ensureSupabasePublicDataReady() {
    if (!hasValidSupabaseEnv) {
        return false;
    }
    if (typeof publicDataReadyCache === "boolean") {
        return publicDataReadyCache;
    }
    if (publicDataReadyPromise) {
        return publicDataReadyPromise;
    }
    publicDataReadyPromise = (async () => {
        try {
            const { error } = await supabase.from("site_settings").select("key").limit(1);
            if (error) {
                publicDataReadyCache = false;
                warnAboutSupabaseReadFailure();
                return false;
            }
            publicDataReadyCache = true;
            return true;
        }
        catch {
            publicDataReadyCache = false;
            warnAboutSupabaseReadFailure();
            return false;
        }
        finally {
            publicDataReadyPromise = null;
        }
    })();
    return publicDataReadyPromise;
}
export function isMissingSupabaseRelationError(error, relationName) {
    if (!error) {
        return false;
    }
    const message = (error.message || "").toLowerCase();
    const relation = (relationName || "").toLowerCase();
    if (error.code === "PGRST205" || error.code === "42P01") {
        return true;
    }
    if (!relation) {
        return message.includes("does not exist") || message.includes("could not find the table");
    }
    return (message.includes(relation) &&
        (message.includes("does not exist") ||
            message.includes("could not find the table") ||
            message.includes("schema cache")));
}
export async function ensureSupabaseCategoriesReady() {
    if (!(await ensureSupabasePublicDataReady())) {
        return false;
    }
    if (typeof categoriesTableReadyCache === "boolean") {
        return categoriesTableReadyCache;
    }
    if (categoriesTableReadyPromise) {
        return categoriesTableReadyPromise;
    }
    categoriesTableReadyPromise = (async () => {
        try {
            const { error } = await supabase.from("categories").select("id").limit(1);
            if (error) {
                categoriesTableReadyCache = !isMissingSupabaseRelationError(error, "categories");
                return categoriesTableReadyCache;
            }
            categoriesTableReadyCache = true;
            return true;
        }
        catch {
            categoriesTableReadyCache = false;
            return false;
        }
        finally {
            categoriesTableReadyPromise = null;
        }
    })();
    return categoriesTableReadyPromise;
}
export async function ensureSupabaseSectionsReady() {
    if (!(await ensureSupabasePublicDataReady())) {
        return false;
    }
    if (typeof sectionsTableReadyCache === "boolean") {
        return sectionsTableReadyCache;
    }
    if (sectionsTableReadyPromise) {
        return sectionsTableReadyPromise;
    }
    sectionsTableReadyPromise = (async () => {
        try {
            const { error } = await supabase.from("sections").select("id").limit(1);
            if (error) {
                sectionsTableReadyCache = !isMissingSupabaseRelationError(error, "sections");
                return sectionsTableReadyCache;
            }
            sectionsTableReadyCache = true;
            return true;
        }
        catch {
            sectionsTableReadyCache = false;
            return false;
        }
        finally {
            sectionsTableReadyPromise = null;
        }
    })();
    return sectionsTableReadyPromise;
}
export async function ensureSupabaseContactsReady() {
    if (!(await ensureSupabasePublicDataReady())) {
        return false;
    }
    if (typeof contactsTableReadyCache === "boolean") {
        return contactsTableReadyCache;
    }
    if (contactsTableReadyPromise) {
        return contactsTableReadyPromise;
    }
    contactsTableReadyPromise = (async () => {
        try {
            const { error } = await supabase.from("contacts").select("id").limit(1);
            if (error) {
                contactsTableReadyCache = !isMissingSupabaseRelationError(error, "contacts");
                return contactsTableReadyCache;
            }
            contactsTableReadyCache = true;
            return true;
        }
        catch {
            contactsTableReadyCache = false;
            return false;
        }
        finally {
            contactsTableReadyPromise = null;
        }
    })();
    return contactsTableReadyPromise;
}
export async function ensureSupabaseCommunityLinksReady() {
    if (!(await ensureSupabasePublicDataReady())) {
        return false;
    }
    if (typeof communityLinksTableReadyCache === "boolean") {
        return communityLinksTableReadyCache;
    }
    if (communityLinksTableReadyPromise) {
        return communityLinksTableReadyPromise;
    }
    communityLinksTableReadyPromise = (async () => {
        try {
            const { error } = await supabase.from("community_links").select("id").limit(1);
            if (error) {
                communityLinksTableReadyCache = !isMissingSupabaseRelationError(error, "community_links");
                return communityLinksTableReadyCache;
            }
            communityLinksTableReadyCache = true;
            return true;
        }
        catch {
            communityLinksTableReadyCache = false;
            return false;
        }
        finally {
            communityLinksTableReadyPromise = null;
        }
    })();
    return communityLinksTableReadyPromise;
}
export async function ensureSupabaseSiteAdsReady() {
    if (!(await ensureSupabasePublicDataReady())) {
        return false;
    }
    if (typeof siteAdsTableReadyCache === "boolean") {
        return siteAdsTableReadyCache;
    }
    if (siteAdsTableReadyPromise) {
        return siteAdsTableReadyPromise;
    }
    siteAdsTableReadyPromise = (async () => {
        try {
            const { error } = await supabase.from("site_ads").select("id").limit(1);
            if (error) {
                siteAdsTableReadyCache = !isMissingSupabaseRelationError(error, "site_ads");
                return siteAdsTableReadyCache;
            }
            siteAdsTableReadyCache = true;
            return true;
        }
        catch {
            siteAdsTableReadyCache = false;
            return false;
        }
        finally {
            siteAdsTableReadyPromise = null;
        }
    })();
    return siteAdsTableReadyPromise;
}
export async function ensureSupabaseBannersReady() {
    if (!(await ensureSupabasePublicDataReady())) {
        return false;
    }
    if (typeof bannersTableReadyCache === "boolean") {
        return bannersTableReadyCache;
    }
    if (bannersTableReadyPromise) {
        return bannersTableReadyPromise;
    }
    bannersTableReadyPromise = (async () => {
        try {
            const { error } = await supabase.from("banners").select("id").limit(1);
            if (error) {
                bannersTableReadyCache = !isMissingSupabaseRelationError(error, "banners");
                return bannersTableReadyCache;
            }
            bannersTableReadyCache = true;
            return true;
        }
        catch {
            bannersTableReadyCache = false;
            return false;
        }
        finally {
            bannersTableReadyPromise = null;
        }
    })();
    return bannersTableReadyPromise;
}
