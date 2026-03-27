import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ensureSupabaseCategoriesReady, ensureSupabaseContactsReady, ensureSupabaseSectionsReady, supabase } from "../lib/supabase";
import { mapContactRow } from "../lib/contactMessages";
import { defaultSiteSettings } from "../lib/supabaseMappers";
function parseSettings(rows) {
    return rows.reduce((accumulator, item) => ({
        ...accumulator,
        [item.key]: item.value || "",
    }), { ...defaultSiteSettings });
}
export function useAdminDashboardData() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [sections, setSections] = useState([]);
    const [categories, setCategories] = useState([]);
    const [orders, setOrders] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [packages, setPackages] = useState([]);
    const [ads, setAds] = useState([]);
    const [posts, setPosts] = useState([]);
    const [catalogSchemaError, setCatalogSchemaError] = useState(null);
    const [contactsSchemaError, setContactsSchemaError] = useState(null);
    const [settingsForm, setSettingsForm] = useState({
        site_name: defaultSiteSettings.site_name,
        site_tagline: defaultSiteSettings.site_tagline,
        whatsapp_number: defaultSiteSettings.whatsapp_number,
        delivery_time_minutes: defaultSiteSettings.delivery_time_minutes,
        contact_email: defaultSiteSettings.contact_email,
        seo_description: defaultSiteSettings.seo_description,
    });
    const refresh = useCallback(async () => {
        setLoading(true);
        const [sectionsReady, categoriesReady, contactsReady] = await Promise.all([
            ensureSupabaseSectionsReady(),
            ensureSupabaseCategoriesReady(),
            ensureSupabaseContactsReady(),
        ]);
        const [sectionsResult, categoriesResult, ordersResult, contactsResult, packagesResult, adsResult, blogResult, settingsResult] = await Promise.all([
            sectionsReady
                ? supabase.from("sections").select("*").order("sort_order", { ascending: true })
                : Promise.resolve({ data: [], error: null }),
            categoriesReady
                ? supabase.from("categories").select("*").order("sort_order", { ascending: true })
                : Promise.resolve({ data: [], error: null }),
            supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(60),
            contactsReady
                ? supabase.from("contacts").select("*").order("created_at", { ascending: false }).limit(60)
                : Promise.resolve({ data: [], error: null }),
            supabase.from("packages").select("*").order("sort_order", { ascending: true }),
            supabase.from("ads").select("*").order("created_at", { ascending: false }).limit(20),
            supabase.from("blog_posts").select("*").order("created_at", { ascending: false }).limit(20),
            supabase.from("site_settings").select("*"),
        ]);
        const error = sectionsResult.error ||
            categoriesResult.error ||
            ordersResult.error ||
            contactsResult.error ||
            packagesResult.error ||
            adsResult.error ||
            blogResult.error ||
            settingsResult.error;
        if (error) {
            toast.error(error.message);
            setLoading(false);
            return;
        }
        setCatalogSchemaError(sectionsReady && categoriesReady
            ? null
            : "The Supabase sections/category hierarchy tables are missing. Run the homepage hierarchy migration to enable live homepage catalog management in admin.");
        setContactsSchemaError(contactsReady
            ? null
            : "The Supabase contacts table is missing. Run the contacts inbox migration to enable message management in admin.");
        setSections(sectionsResult.data || []);
        setCategories(categoriesResult.data || []);
        setOrders(ordersResult.data || []);
        setContacts((contactsResult.data || []).map((row) => mapContactRow(row)));
        setPackages(packagesResult.data || []);
        setAds(adsResult.data || []);
        setPosts(blogResult.data || []);
        const parsedSettings = parseSettings(settingsResult.data || []);
        setSettingsForm({
            site_name: parsedSettings.site_name || defaultSiteSettings.site_name,
            site_tagline: parsedSettings.site_tagline || defaultSiteSettings.site_tagline,
            whatsapp_number: parsedSettings.whatsapp_number || defaultSiteSettings.whatsapp_number,
            delivery_time_minutes: parsedSettings.delivery_time_minutes || defaultSiteSettings.delivery_time_minutes,
            contact_email: parsedSettings.contact_email || defaultSiteSettings.contact_email,
            seo_description: parsedSettings.seo_description || defaultSiteSettings.seo_description,
        });
        setLoading(false);
    }, []);
    useEffect(() => {
        void refresh();
    }, [refresh]);
    async function withSaving(task) {
        setSaving(true);
        try {
            await task();
            await refresh();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to save.");
        }
        finally {
            setSaving(false);
        }
    }
    async function saveSettings() {
        await withSaving(async () => {
            const payload = Object.entries(settingsForm).map(([key, value]) => ({
                key,
                value,
                updated_at: new Date().toISOString(),
            }));
            const { error } = await supabase.from("site_settings").upsert(payload, { onConflict: "key" });
            if (error) {
                throw new Error(error.message);
            }
            toast.success("Settings saved.");
        });
    }
    async function updateOrderStatus(id, status) {
        await withSaving(async () => {
            const { error } = await supabase
                .from("orders")
                .update({
                status,
                updated_at: new Date().toISOString(),
                delivered_at: status === "delivered" ? new Date().toISOString() : null,
            })
                .eq("id", id);
            if (error) {
                throw new Error(error.message);
            }
            toast.success("Order updated.");
        });
    }
    async function updateContactStatus(id, status, adminReply) {
        await withSaving(async () => {
            const { error } = await supabase
                .from("contacts")
                .update({
                status,
                admin_reply: adminReply ?? null,
                replied_at: status === "replied" ? new Date().toISOString() : null,
                updated_at: new Date().toISOString(),
            })
                .eq("id", id);
            if (error) {
                throw new Error(error.message);
            }
            toast.success("Contact updated.");
        });
    }
    const metrics = useMemo(() => ({
        totalRevenue: orders.reduce((sum, order) => sum + Number(order.amount_bdt), 0),
        pendingOrders: orders.filter((order) => order.status === "pending" || order.status === "processing").length,
        deliveredOrders: orders.filter((order) => order.status === "delivered").length,
        totalContacts: contacts.length,
        unreadContacts: contacts.filter((contact) => contact.status === "new").length,
        repliedContacts: contacts.filter((contact) => contact.status === "replied").length,
        activeSections: sections.filter((section) => section.is_active).length,
        activeCategories: categories.filter((category) => category.is_active).length,
        activePackages: packages.filter((pkg) => pkg.is_active).length,
        activeAds: ads.filter((ad) => ad.is_active).length,
        publishedPosts: posts.filter((post) => post.is_published).length,
    }), [ads, categories, contacts, orders, packages, posts, sections]);
    return {
        loading,
        saving,
        sections,
        categories,
        orders,
        contacts,
        packages,
        ads,
        posts,
        catalogSchemaError,
        contactsSchemaError,
        settingsForm,
        setSettingsForm,
        refresh,
        saveSettings,
        updateOrderStatus,
        updateContactStatus,
        metrics,
    };
}
