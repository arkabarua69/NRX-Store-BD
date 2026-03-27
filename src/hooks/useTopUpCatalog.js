import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSupabaseCategoriesReady, ensureSupabasePublicDataReady, ensureSupabaseSectionsReady, hasValidSupabaseEnv, isMissingSupabaseRelationError, supabase, } from "../lib/supabase";
import { getFallbackCategories, getFallbackPackages, getFallbackSections, mapCategoryRowToOption, mapPackageRowToOption, mapSectionRowToOption, } from "../lib/supabaseMappers";
function createFallbackCatalog(error) {
    return {
        sections: getFallbackSections(),
        categories: getFallbackCategories(),
        packages: getFallbackPackages(),
        error,
        isFallback: true,
    };
}
function getCatalogErrorMessage(error) {
    if (error instanceof Error) {
        return error.message;
    }
    return "We could not load the live top-up catalog, so a fallback catalog is being shown.";
}
async function fetchTopUpCatalog() {
    try {
        if (!(await ensureSupabasePublicDataReady())) {
            return createFallbackCatalog("Supabase public data is unavailable, so a fallback catalog is being shown.");
        }
        const [sectionsReady, categoriesReady] = await Promise.all([
            ensureSupabaseSectionsReady(),
            ensureSupabaseCategoriesReady(),
        ]);
        if (!sectionsReady || !categoriesReady) {
            return createFallbackCatalog("The live section/category schema is missing. Run the homepage catalog migration to restore database-driven sections, categories, and packages.");
        }
        const [sectionsResult, categoriesResult, packagesResult] = await Promise.all([
            supabase.from("sections").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
            supabase.from("categories").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
            supabase.from("packages").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
        ]);
        if (sectionsResult.error) {
            if (isMissingSupabaseRelationError(sectionsResult.error, "sections")) {
                return createFallbackCatalog("The Supabase sections table is missing. Run the homepage catalog migration to restore the section hierarchy.");
            }
            throw new Error(sectionsResult.error.message);
        }
        if (categoriesResult.error) {
            if (isMissingSupabaseRelationError(categoriesResult.error, "categories")) {
                return createFallbackCatalog("The Supabase categories table is missing. Run the homepage catalog migration to restore database-driven category pages.");
            }
            throw new Error(categoriesResult.error.message);
        }
        if (packagesResult.error) {
            throw new Error(packagesResult.error.message);
        }
        const nextSections = (sectionsResult.data || []).map(mapSectionRowToOption);
        const activeSectionIds = new Set(nextSections.map((section) => section.id));
        const nextCategories = (categoriesResult.data || [])
            .map(mapCategoryRowToOption)
            .filter((category) => activeSectionIds.has(category.sectionId));
        const activeCategoryIds = new Set(nextCategories.map((category) => category.id));
        const nextPackages = (packagesResult.data || [])
            .map(mapPackageRowToOption)
            .filter((item) => activeCategoryIds.has(item.topupCategoryId));
        const hasMissingCategoryLinks = nextPackages.some((item) => !item.topupCategoryId);
        if (!nextSections.length || !nextCategories.length || hasMissingCategoryLinks) {
            return createFallbackCatalog("The live catalog hierarchy is incomplete. Using fallback sections, categories, and packages until the migration is applied.");
        }
        return {
            sections: nextSections,
            categories: nextCategories,
            packages: nextPackages,
            error: null,
            isFallback: false,
        };
    }
    catch (error) {
        return createFallbackCatalog(getCatalogErrorMessage(error));
    }
}
export function useTopUpCatalog() {
    const queryClient = useQueryClient();
    const isSubscribedRef = useRef(false);
    const query = useQuery({
        queryKey: ["topup-catalog"],
        queryFn: fetchTopUpCatalog,
        staleTime: 60 * 1000,
        gcTime: 5 * 60 * 1000,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
    useEffect(() => {
        if (isSubscribedRef.current || !hasValidSupabaseEnv || (query.data?.isFallback ?? false)) {
            return;
        }
        isSubscribedRef.current = true;
        const sectionChannel = supabase
            .channel("topup-sections-realtime")
            .on("postgres_changes", { event: "*", schema: "public", table: "sections" }, () => {
            void queryClient.invalidateQueries({ queryKey: ["topup-catalog"] });
        })
            .subscribe();
        const categoryChannel = supabase
            .channel("topup-categories-realtime")
            .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, () => {
            void queryClient.invalidateQueries({ queryKey: ["topup-catalog"] });
        })
            .subscribe();
        const packageChannel = supabase
            .channel("topup-packages-realtime")
            .on("postgres_changes", { event: "*", schema: "public", table: "packages" }, () => {
            void queryClient.invalidateQueries({ queryKey: ["topup-catalog"] });
        })
            .subscribe();
        return () => {
            void supabase.removeChannel(sectionChannel);
            void supabase.removeChannel(categoryChannel);
            void supabase.removeChannel(packageChannel);
            isSubscribedRef.current = false;
        };
    }, [query.data?.isFallback, queryClient]);
    return {
        sections: query.data?.sections || [],
        categories: query.data?.categories || [],
        packages: query.data?.packages || [],
        loading: query.isPending,
        error: query.data?.error || null,
        isFallback: query.data?.isFallback || false,
    };
}
