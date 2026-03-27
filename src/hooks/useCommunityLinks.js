import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ensureSupabaseCommunityLinksReady, supabase } from "../lib/supabase";
import { mapCommunityLinkRow } from "../lib/communityLinks";
const defaultFormState = {
    platform_name: "discord",
    title: "Join our Discord community",
    description: "Get updates, announcements, and support in one place.",
    button_text: "Join Now",
    link_url: "https://discord.gg/dUQuwW7Df9",
    is_active: true,
    icon: "discord",
};
export function useCommunityLinks() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [links, setLinks] = useState([]);
    const [schemaError, setSchemaError] = useState(null);
    const [formState, setFormState] = useState(defaultFormState);
    const [editingId, setEditingId] = useState(null);
    const refresh = useCallback(async () => {
        setLoading(true);
        const ready = await ensureSupabaseCommunityLinksReady();
        if (!ready) {
            setSchemaError("The Supabase community_links table is missing. Run the community links migration.");
            setLinks([]);
            setLoading(false);
            return;
        }
        const { data, error } = await supabase.from("community_links").select("*").order("created_at", { ascending: false });
        if (error) {
            toast.error(error.message);
            setLoading(false);
            return;
        }
        setSchemaError(null);
        setLinks((data || []).map(mapCommunityLinkRow));
        setLoading(false);
    }, []);
    useEffect(() => {
        void refresh();
    }, [refresh]);
    const activeLinks = useMemo(() => links.filter((link) => link.isActive), [links]);
    async function withSaving(task) {
        setSaving(true);
        try {
            await task();
            await refresh();
            resetForm();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to save community link.");
        }
        finally {
            setSaving(false);
        }
    }
    function startEdit(link) {
        setEditingId(link.id);
        setFormState({
            platform_name: link.platformName,
            title: link.title,
            description: link.description,
            button_text: link.buttonText,
            link_url: link.linkUrl,
            is_active: link.isActive,
            icon: link.icon || link.platformName,
        });
    }
    function resetForm() {
        setEditingId(null);
        setFormState(defaultFormState);
    }
    async function saveLink() {
        await withSaving(async () => {
            const payloadBase = {
                platform_name: formState.platform_name.trim().toLowerCase(),
                title: formState.title.trim(),
                description: formState.description.trim(),
                button_text: formState.button_text.trim(),
                link_url: formState.link_url.trim(),
                is_active: formState.is_active,
                icon: formState.icon.trim() || formState.platform_name.trim().toLowerCase(),
            };
            if (editingId) {
                const payload = {
                    ...payloadBase,
                    updated_at: new Date().toISOString(),
                };
                const { error } = await supabase.from("community_links").update(payload).eq("id", editingId);
                if (error) {
                    throw new Error(error.message);
                }
            }
            else {
                const payload = {
                    ...payloadBase,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                };
                const { error } = await supabase.from("community_links").insert(payload);
                if (error) {
                    throw new Error(error.message);
                }
            }
            toast.success(editingId ? "Community link updated." : "Community link added.");
        });
    }
    async function deleteLink(id) {
        await withSaving(async () => {
            const { error } = await supabase.from("community_links").delete().eq("id", id);
            if (error) {
                throw new Error(error.message);
            }
            toast.success("Community link deleted.");
        });
    }
    async function toggleLink(id, isActive) {
        await withSaving(async () => {
            const { error } = await supabase
                .from("community_links")
                .update({ is_active: isActive, updated_at: new Date().toISOString() })
                .eq("id", id);
            if (error) {
                throw new Error(error.message);
            }
            toast.success(isActive ? "Community link activated." : "Community link disabled.");
        });
    }
    return {
        loading,
        saving,
        links,
        activeLinks,
        schemaError,
        formState,
        setFormState,
        editingId,
        startEdit,
        resetForm,
        saveLink,
        deleteLink,
        toggleLink,
    };
}
