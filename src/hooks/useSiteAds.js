import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ensureSupabaseSiteAdsReady, supabase } from "../lib/supabase";
import { defaultSiteAdFormState, mapSiteAdRow } from "../lib/siteAds";
export function useSiteAds() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [ads, setAds] = useState([]);
    const [formState, setFormState] = useState(defaultSiteAdFormState);
    const [editingId, setEditingId] = useState(null);
    const [schemaError, setSchemaError] = useState(null);
    const refresh = useCallback(async () => {
        setLoading(true);
        const ready = await ensureSupabaseSiteAdsReady();
        if (!ready) {
            setAds([]);
            setSchemaError("The Supabase site_ads table is missing. Run the site ads migration.");
            setLoading(false);
            return;
        }
        const { data, error } = await supabase.from("site_ads").select("*").order("created_at", { ascending: false });
        if (error) {
            toast.error(error.message);
            setLoading(false);
            return;
        }
        setAds((data || []).map(mapSiteAdRow));
        setSchemaError(null);
        setLoading(false);
    }, []);
    useEffect(() => {
        void refresh();
    }, [refresh]);
    const activeAds = useMemo(() => ads.filter((ad) => ad.isActive), [ads]);
    function resetForm() {
        setEditingId(null);
        setFormState(defaultSiteAdFormState);
    }
    function startEdit(ad) {
        setEditingId(ad.id);
        setFormState({
            ad_text: ad.adText,
            ad_link: ad.adLink || "",
            bg_color: ad.bgColor || "#0f172a",
            is_active: ad.isActive,
        });
    }
    async function saveAd() {
        setSaving(true);
        try {
            const payloadBase = {
                ad_text: formState.ad_text.trim(),
                ad_link: formState.ad_link.trim() || null,
                bg_color: formState.bg_color.trim() || null,
                is_active: formState.is_active,
            };
            if (editingId) {
                const payload = {
                    ...payloadBase,
                    updated_at: new Date().toISOString(),
                };
                const { error } = await supabase.from("site_ads").update(payload).eq("id", editingId);
                if (error)
                    throw new Error(error.message);
            }
            else {
                const payload = {
                    ...payloadBase,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                };
                const { error } = await supabase.from("site_ads").insert(payload);
                if (error)
                    throw new Error(error.message);
            }
            toast.success(editingId ? "Ad updated." : "Ad added.");
            await refresh();
            resetForm();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to save ad.");
        }
        finally {
            setSaving(false);
        }
    }
    async function deleteAd(id) {
        setSaving(true);
        try {
            const { error } = await supabase.from("site_ads").delete().eq("id", id);
            if (error)
                throw new Error(error.message);
            toast.success("Ad deleted.");
            await refresh();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to delete ad.");
        }
        finally {
            setSaving(false);
        }
    }
    async function toggleAd(id, isActive) {
        setSaving(true);
        try {
            const { error } = await supabase
                .from("site_ads")
                .update({ is_active: isActive, updated_at: new Date().toISOString() })
                .eq("id", id);
            if (error)
                throw new Error(error.message);
            toast.success(isActive ? "Ad enabled." : "Ad disabled.");
            await refresh();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to update ad.");
        }
        finally {
            setSaving(false);
        }
    }
    return {
        loading,
        saving,
        ads,
        activeAds,
        schemaError,
        formState,
        setFormState,
        editingId,
        startEdit,
        resetForm,
        saveAd,
        deleteAd,
        toggleAd,
    };
}
