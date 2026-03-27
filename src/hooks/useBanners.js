import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ensureSupabaseBannersReady, supabase } from "../lib/supabase";
import { bannerImageBucket, defaultBannerFormState, mapBannerRow } from "../lib/banners";
async function uploadBannerImage(file) {
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const filePath = `uploads/banners/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from(bannerImageBucket).upload(filePath, file, {
        upsert: true,
        cacheControl: "3600",
        contentType: file.type || "image/jpeg",
    });
    if (uploadError) {
        throw new Error(uploadError.message);
    }
    const { data } = supabase.storage.from(bannerImageBucket).getPublicUrl(filePath);
    return data.publicUrl;
}
export function useBanners() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [banners, setBanners] = useState([]);
    const [schemaError, setSchemaError] = useState(null);
    const [formState, setFormState] = useState(defaultBannerFormState);
    const [editingId, setEditingId] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const refresh = useCallback(async () => {
        setLoading(true);
        const ready = await ensureSupabaseBannersReady();
        if (!ready) {
            setBanners([]);
            setSchemaError("The Supabase banners table is missing. Run the homepage banners migration.");
            setLoading(false);
            return;
        }
        const { data, error } = await supabase.from("banners").select("*").order("sort_order", { ascending: true });
        if (error) {
            toast.error(error.message);
            setLoading(false);
            return;
        }
        setBanners((data || []).map(mapBannerRow));
        setSchemaError(null);
        setLoading(false);
    }, []);
    useEffect(() => {
        void refresh();
    }, [refresh]);
    const activeBanners = useMemo(() => banners.filter((banner) => banner.isActive), [banners]);
    function resetForm() {
        setEditingId(null);
        setFormState(defaultBannerFormState);
        setImageFile(null);
        setImagePreview("");
    }
    function startEdit(banner) {
        setEditingId(banner.id);
        setFormState({
            image_url: banner.imageUrl,
            is_active: banner.isActive,
            sort_order: String(banner.sortOrder),
        });
        setImageFile(null);
        setImagePreview(banner.imageUrl);
    }
    async function saveBanner() {
        setSaving(true);
        try {
            const nextImageUrl = imageFile ? await uploadBannerImage(imageFile) : formState.image_url.trim();
            if (!nextImageUrl) {
                throw new Error("Banner image is required.");
            }
            const payloadBase = {
                image_url: nextImageUrl,
                is_active: formState.is_active,
                sort_order: Number.parseInt(formState.sort_order, 10) || 1,
            };
            if (editingId) {
                const payload = {
                    ...payloadBase,
                    updated_at: new Date().toISOString(),
                };
                const { error } = await supabase.from("banners").update(payload).eq("id", editingId);
                if (error)
                    throw new Error(error.message);
            }
            else {
                const payload = {
                    ...payloadBase,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                };
                const { error } = await supabase.from("banners").insert(payload);
                if (error)
                    throw new Error(error.message);
            }
            toast.success(editingId ? "Banner updated." : "Banner added.");
            await refresh();
            resetForm();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to save banner.");
        }
        finally {
            setSaving(false);
        }
    }
    async function deleteBanner(id) {
        setSaving(true);
        try {
            const { error } = await supabase.from("banners").delete().eq("id", id);
            if (error)
                throw new Error(error.message);
            toast.success("Banner deleted.");
            await refresh();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to delete banner.");
        }
        finally {
            setSaving(false);
        }
    }
    async function toggleBanner(id, isActive) {
        setSaving(true);
        try {
            const { error } = await supabase
                .from("banners")
                .update({ is_active: isActive, updated_at: new Date().toISOString() })
                .eq("id", id);
            if (error)
                throw new Error(error.message);
            toast.success(isActive ? "Banner enabled." : "Banner disabled.");
            await refresh();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to update banner.");
        }
        finally {
            setSaving(false);
        }
    }
    return {
        loading,
        saving,
        banners,
        activeBanners,
        schemaError,
        formState,
        setFormState,
        editingId,
        imageFile,
        setImageFile,
        imagePreview,
        setImagePreview,
        startEdit,
        resetForm,
        saveBanner,
        deleteBanner,
        toggleBanner,
    };
}
