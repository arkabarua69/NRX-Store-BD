import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSupabasePublicDataReady, supabase } from "../lib/supabase";
import { defaultSiteSettings } from "../lib/supabaseMappers";
async function fetchSettings() {
    if (!(await ensureSupabasePublicDataReady())) {
        return defaultSiteSettings;
    }
    const { data, error } = await supabase.from("site_settings").select("key, value");
    if (error) {
        throw new Error(error.message);
    }
    return (data || []).reduce((accumulator, item) => ({
        ...accumulator,
        [item.key]: item.value || "",
    }), { ...defaultSiteSettings });
}
export function useSettings() {
    const queryClient = useQueryClient();
    const isSubscribedRef = useRef(false);
    const query = useQuery({
        queryKey: ["site-settings"],
        queryFn: fetchSettings,
        staleTime: 0, // Always consider data stale to enable real-time updates
        gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
        initialData: defaultSiteSettings,
    });
    // Set up real-time subscription for settings changes
    useEffect(() => {
        if (isSubscribedRef.current) {
            return;
        }
        isSubscribedRef.current = true;
        const channel = supabase
            .channel("site-settings-realtime")
            .on("postgres_changes", { event: "*", schema: "public", table: "site_settings" }, (payload) => {
            if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
                const nextSetting = payload.new;
                queryClient.setQueryData(["site-settings"], (current) => ({
                    ...current,
                    [nextSetting.key]: nextSetting.value || "",
                }));
            }
        })
            .subscribe();
        return () => {
            void supabase.removeChannel(channel);
            isSubscribedRef.current = false;
        };
    }, [queryClient]);
    return {
        settings: query.data || defaultSiteSettings,
        loading: query.isLoading,
        error: query.error instanceof Error ? query.error.message : null,
    };
}
