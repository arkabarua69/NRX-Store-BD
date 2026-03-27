import { ArrowUpRight, FolderKanban, Layers3, LoaderCircle, Package2, PencilLine, Plus, RefreshCcw, Save, Trash2, } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { ensureSupabaseCategoriesReady, ensureSupabaseSectionsReady, supabase } from "../../lib/supabase";
import { buildCategoryHref, categoryImageBucket, categoryIconOptions, categoryToneOptions, createCategoryFormFieldsText, createCategoryInstructionsText, createDefaultFormFields, resolveCategoryImageUrl, } from "../../lib/topupCatalog";
import { formatCurrency } from "../../lib/format";
import { AdminModal } from "./AdminPrimitives";
import { ConfirmationDialog } from "./ConfirmationDialog";
function slugify(value) {
    return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function parseSortOrder(value, fallback) {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? Math.max(parsed, 0) : fallback;
}
function createEmptySectionForm() {
    return { id: "", title: "", slug: "", description: "", sort_order: "1", is_active: true };
}
function createEmptyCategoryForm(sectionId = "") {
    return {
        id: "",
        section_id: sectionId,
        name: "",
        slug: "",
        badge: "",
        description: "",
        hero_title: "",
        hero_subtitle: "",
        icon_key: "gem",
        theme_tone: "rose",
        image_url: "",
        instructions_text: "Choose a package\nEnter player details\nComplete payment and confirm the order",
        form_fields_text: JSON.stringify(createDefaultFormFields(), null, 2),
        sort_order: "1",
        is_active: true,
    };
}
function createEmptyPackageForm(categoryId = "") {
    return {
        id: "",
        category_id: categoryId,
        name: "",
        badge: "",
        description: "",
        diamonds: "",
        price_bdt: "",
        old_price_bdt: "",
        bonus_diamonds: "",
        category: "popular",
        eta_text: "",
        sort_order: "1",
        is_popular: false,
        is_active: true,
    };
}
function mapSectionToForm(section) {
    return {
        id: section.id,
        title: section.title,
        slug: section.slug,
        description: section.description || "",
        sort_order: String(section.sort_order),
        is_active: section.is_active,
    };
}
function mapCategoryToForm(category) {
    return {
        id: category.id,
        section_id: category.section_id,
        name: category.name,
        slug: category.slug,
        badge: category.badge || "",
        description: category.description || "",
        hero_title: category.hero_title || "",
        hero_subtitle: category.hero_subtitle || "",
        image_url: category.image_url || "",
        icon_key: category.icon_key,
        theme_tone: category.theme_tone,
        instructions_text: createCategoryInstructionsText({
            instructions: Array.isArray(category.instructions_json)
                ? category.instructions_json.filter((item) => typeof item === "string")
                : [],
        }),
        form_fields_text: JSON.stringify(category.form_fields_json || createDefaultFormFields(), null, 2),
        sort_order: String(category.sort_order),
        is_active: category.is_active,
    };
}
function mapPackageToForm(pkg) {
    return {
        id: pkg.id,
        category_id: pkg.category_id,
        name: pkg.name,
        badge: pkg.badge || "",
        description: pkg.description || "",
        diamonds: String(pkg.diamonds),
        price_bdt: String(pkg.price_bdt),
        old_price_bdt: pkg.old_price_bdt ? String(pkg.old_price_bdt) : "",
        bonus_diamonds: String(pkg.bonus_diamonds),
        category: pkg.category,
        eta_text: pkg.eta_text || "",
        sort_order: String(pkg.sort_order),
        is_popular: pkg.is_popular,
        is_active: pkg.is_active,
    };
}
function Panel(props) {
    return (<section className="admin-panel">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--text-secondary)]">{props.countLabel}</p>
            <h3 className="mt-1.5 admin-section-heading">{props.title}</h3>
            <p className="mt-1.5 max-w-3xl text-sm leading-7 text-[var(--text-secondary)]">{props.description}</p>
            {props.headerStats ? <div className="mt-2">{props.headerStats}</div> : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={props.onReload} className="btn-outline">
              <RefreshCcw className="h-4 w-4"/>
              Reload
            </button>
            <button type="button" onClick={props.onAdd} disabled={props.addDisabled} className="btn-primary">
              <Plus className="h-4 w-4"/>
              {props.addLabel}
            </button>
          </div>
        </div>
      </div>
      <div className="p-4 sm:p-5">{props.children}</div>
    </section>);
}
function Pill(props) {
    const toneClasses = {
        neutral: "bg-slate-100 text-slate-700",
        rose: "bg-blue-50 text-blue-700",
        emerald: "bg-emerald-50 text-emerald-700",
        sky: "bg-sky-50 text-sky-700",
        violet: "bg-blue-50 text-blue-700",
        amber: "bg-amber-50 text-amber-700",
    };
    return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${toneClasses[props.tone || "neutral"]}`}>{props.children}</span>;
}
function StatusPill(props) {
    return <Pill tone={props.active ? "emerald" : "neutral"}>{props.label}</Pill>;
}
function ManagerEntry(props) {
    const Icon = props.icon;
    return (<article className="rounded-2xl border border-[var(--border)] bg-white px-4 py-2 shadow-sm lg:px-5 lg:py-2.5">
      <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 flex-[1.15] items-center gap-3">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${props.iconToneClass}`}>
            <Icon className="h-4 w-4"/>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h4 className="truncate text-base font-semibold tracking-tight text-[var(--text-primary)] lg:text-lg">{props.title}</h4>
              <p className="truncate text-sm leading-5 text-[var(--text-secondary)]">{props.description}</p>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">{props.chips}</div>
            {props.extra ? <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm leading-5 text-[var(--text-secondary)]">{props.extra}</div> : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-start gap-2 xl:min-w-[230px] xl:justify-end">
          <span className="hidden text-xs font-medium uppercase tracking-[0.22em] text-[var(--text-secondary)] lg:block">{props.footerLabel}</span>
          <div className="flex flex-wrap gap-2">{props.actions}</div>
        </div>
      </div>
    </article>);
}
function ActionButton(props) {
    const Icon = props.icon;
    return (<button type="button" onClick={props.onClick} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${props.tone === "danger" ? "border-rose-200 bg-white text-rose-600 hover:bg-rose-50" : "border-[var(--border)] bg-white text-[var(--text-primary)] hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"}`}>
      <Icon className="h-4 w-4"/>
      {props.label}
    </button>);
}
function FormField(props) {
    return (<label className={`block ${props.className || ""}`}>
      <span className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">{props.label}</span>
      {props.children}
    </label>);
}
function ToggleTile(props) {
    return (<label className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-slate-50 px-4 py-3">
      <input type="checkbox" checked={props.checked} onChange={(event) => props.onChange(event.target.checked)}/>
      <span className="text-sm font-medium text-[var(--text-primary)]">{props.label}</span>
    </label>);
}
function ModalActions(props) {
    return (<div className="flex flex-col gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
      <button type="button" onClick={props.onReset} className="btn-outline">Clear Form</button>
      <button type="submit" disabled={props.saving || props.disabled} className="btn-primary">
        <Save className="h-4 w-4"/>
        {props.submitLabel}
      </button>
    </div>);
}
function getCategoryTonePill(tone) {
    if (tone === "rose" || tone === "pink" || tone === "red")
        return "rose";
    if (tone === "blue" || tone === "sky" || tone === "cyan")
        return "sky";
    if (tone === "emerald" || tone === "green")
        return "emerald";
    if (tone === "purple" || tone === "violet")
        return "violet";
    if (tone === "amber" || tone === "orange" || tone === "yellow")
        return "amber";
    return "neutral";
}
function getPackageTierPill(tier) {
    if (tier === "premium")
        return "amber";
    if (tier === "popular")
        return "rose";
    if (tier === "starter")
        return "sky";
    return "neutral";
}
async function uploadCategoryImage(file) {
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const filePath = `${categoryImageBucket}/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from(categoryImageBucket).upload(filePath, file, {
        upsert: true,
        cacheControl: "3600",
        contentType: file.type || "image/jpeg",
    });
    if (uploadError) {
        throw new Error(uploadError.message);
    }
    const { data } = supabase.storage.from(categoryImageBucket).getPublicUrl(filePath);
    return data.publicUrl;
}
export function TopUpCatalogManager({ onUpdated, mode = "all" }) {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [sections, setSections] = useState([]);
    const [categories, setCategories] = useState([]);
    const [packages, setPackages] = useState([]);
    const [schemaError, setSchemaError] = useState(null);
    const [activeModal, setActiveModal] = useState(null);
    const [deleteIntent, setDeleteIntent] = useState(null);
    const [sectionForm, setSectionForm] = useState(createEmptySectionForm);
    const [categoryForm, setCategoryForm] = useState(createEmptyCategoryForm);
    const [packageForm, setPackageForm] = useState(createEmptyPackageForm);
    const [categoryImageFile, setCategoryImageFile] = useState(null);
    const [categoryImagePreview, setCategoryImagePreview] = useState("");
    const sectionNameById = useMemo(() => Object.fromEntries(sections.map((section) => [section.id, section.title])), [sections]);
    const categoryNameById = useMemo(() => Object.fromEntries(categories.map((category) => [category.id, category.name])), [categories]);
    const categoryById = useMemo(() => Object.fromEntries(categories.map((category) => [category.id, category])), [categories]);
    const categoryCountBySectionId = useMemo(() => categories.reduce((accumulator, item) => {
        accumulator[item.section_id] = (accumulator[item.section_id] || 0) + 1;
        return accumulator;
    }, {}), [categories]);
    const packageCountByCategoryId = useMemo(() => packages.reduce((accumulator, item) => {
        accumulator[item.category_id] = (accumulator[item.category_id] || 0) + 1;
        return accumulator;
    }, {}), [packages]);
    const activeSectionsCount = useMemo(() => sections.filter((section) => section.is_active).length, [sections]);
    const activeCategoriesCount = useMemo(() => categories.filter((category) => category.is_active).length, [categories]);
    const activePackagesCount = useMemo(() => packages.filter((pkg) => pkg.is_active).length, [packages]);
    const popularPackagesCount = useMemo(() => packages.filter((pkg) => pkg.is_popular).length, [packages]);
    const showSections = mode === "all" || mode === "sections";
    const showCategories = mode === "all" || mode === "categories";
    const showPackages = mode === "all" || mode === "packages";
    const loadCatalog = useCallback(async () => {
        setLoading(true);
        const [sectionsReady, categoriesReady] = await Promise.all([ensureSupabaseSectionsReady(), ensureSupabaseCategoriesReady()]);
        const [sectionsResult, categoriesResult, packagesResult] = await Promise.all([
            sectionsReady ? supabase.from("sections").select("*").order("sort_order", { ascending: true }) : Promise.resolve({ data: [], error: null }),
            categoriesReady ? supabase.from("categories").select("*").order("sort_order", { ascending: true }) : Promise.resolve({ data: [], error: null }),
            supabase.from("packages").select("*").order("sort_order", { ascending: true }),
        ]);
        if (sectionsResult.error || categoriesResult.error || packagesResult.error) {
            toast.error(sectionsResult.error?.message || categoriesResult.error?.message || packagesResult.error?.message || "Unable to load homepage catalog manager.");
            setLoading(false);
            return;
        }
        const nextSections = sectionsResult.data || [];
        const nextCategories = categoriesResult.data || [];
        const nextPackages = packagesResult.data || [];
        setSchemaError(sectionsReady && categoriesReady ? null : "The Supabase homepage hierarchy tables are missing. Run the sections/category migration before managing live sections, categories, and packages here.");
        setSections(nextSections);
        setCategories(nextCategories);
        setPackages(nextPackages);
        setCategoryForm((current) => current.id || current.section_id || !nextSections.length ? current : createEmptyCategoryForm(nextSections[0].id));
        setPackageForm((current) => current.id || current.category_id || !nextCategories.length ? current : createEmptyPackageForm(nextCategories[0].id));
        setLoading(false);
    }, []);
    useEffect(() => {
        void loadCatalog();
    }, [loadCatalog]);
    async function withSaving(task) {
        setSaving(true);
        try {
            await task();
            await loadCatalog();
            await onUpdated?.();
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to save.");
        }
        finally {
            setSaving(false);
        }
    }
    function openCreateSectionModal() {
        setSectionForm(createEmptySectionForm());
        setActiveModal("section");
    }
    function openEditSectionModal(section) {
        setSectionForm(mapSectionToForm(section));
        setActiveModal("section");
    }
    function openCreateCategoryModal() {
        setCategoryForm(createEmptyCategoryForm(sections[0]?.id || ""));
        setCategoryImageFile(null);
        setCategoryImagePreview("");
        setActiveModal("category");
    }
    function openEditCategoryModal(category) {
        setCategoryForm(mapCategoryToForm(category));
        setCategoryImageFile(null);
        setCategoryImagePreview(category.image_url || "");
        setActiveModal("category");
    }
    function openCreatePackageModal() {
        setPackageForm(createEmptyPackageForm(categories[0]?.id || ""));
        setActiveModal("package");
    }
    function openEditPackageModal(pkg) {
        setPackageForm(mapPackageToForm(pkg));
        setActiveModal("package");
    }
    async function saveSection() {
        if (schemaError) {
            toast.error(schemaError);
            return;
        }
        await withSaving(async () => {
            const slug = slugify(sectionForm.slug || sectionForm.title);
            if (!sectionForm.title.trim())
                throw new Error("Section title is required.");
            if (!slug)
                throw new Error("A valid section slug is required.");
            const payload = {
                slug,
                title: sectionForm.title.trim(),
                description: sectionForm.description.trim() || null,
                sort_order: parseSortOrder(sectionForm.sort_order, sections.length + 1),
                is_active: sectionForm.is_active,
                updated_at: new Date().toISOString(),
            };
            const query = sectionForm.id ? supabase.from("sections").update(payload).eq("id", sectionForm.id) : supabase.from("sections").insert(payload);
            const { error } = await query;
            if (error)
                throw new Error(error.message);
            setSectionForm(createEmptySectionForm());
            setActiveModal(null);
            toast.success(sectionForm.id ? "Section updated." : "Section created.");
        });
    }
    async function saveCategory() {
        if (schemaError) {
            toast.error(schemaError);
            return;
        }
        await withSaving(async () => {
            const slug = slugify(categoryForm.slug || categoryForm.name);
            const selectedSection = sections.find((section) => section.id === categoryForm.section_id) || null;
            if (!selectedSection)
                throw new Error("Please choose a section for this category.");
            if (!categoryForm.name.trim())
                throw new Error("Category name is required.");
            if (!slug)
                throw new Error("A valid category slug is required.");
            let formFieldsJson;
            try {
                formFieldsJson = JSON.parse(categoryForm.form_fields_text || createCategoryFormFieldsText());
            }
            catch {
                throw new Error("Form fields JSON is invalid.");
            }
            const instructionsJson = categoryForm.instructions_text.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
            const siblingCount = categories.filter((category) => category.section_id === selectedSection.id).length;
            let imageUrl = categoryForm.image_url.trim() || null;
            if (categoryImageFile) {
                imageUrl = await uploadCategoryImage(categoryImageFile);
            }
            const payload = {
                section_id: selectedSection.id,
                slug,
                name: categoryForm.name.trim(),
                badge: categoryForm.badge.trim() || null,
                description: categoryForm.description.trim() || null,
                image_url: imageUrl,
                hero_title: categoryForm.hero_title.trim() || null,
                hero_subtitle: categoryForm.hero_subtitle.trim() || null,
                section_key: selectedSection.slug,
                icon_key: categoryForm.icon_key,
                theme_tone: categoryForm.theme_tone,
                instructions_json: instructionsJson,
                form_fields_json: formFieldsJson,
                sort_order: parseSortOrder(categoryForm.sort_order, siblingCount + 1),
                is_active: categoryForm.is_active,
                updated_at: new Date().toISOString(),
            };
            const query = categoryForm.id ? supabase.from("categories").update(payload).eq("id", categoryForm.id) : supabase.from("categories").insert(payload);
            const { error } = await query;
            if (error)
                throw new Error(error.message);
            setCategoryForm(createEmptyCategoryForm(sections[0]?.id || ""));
            setCategoryImageFile(null);
            setCategoryImagePreview("");
            setActiveModal(null);
            toast.success(categoryForm.id ? "Category updated." : "Category created.");
        });
    }
    async function savePackage() {
        if (schemaError) {
            toast.error(schemaError);
            return;
        }
        await withSaving(async () => {
            if (!packageForm.category_id)
                throw new Error("Please select a category for this package.");
            if (!packageForm.name.trim())
                throw new Error("Package name is required.");
            const siblingCount = packages.filter((item) => item.category_id === packageForm.category_id).length;
            const payload = {
                category_id: packageForm.category_id,
                name: packageForm.name.trim(),
                badge: packageForm.badge.trim() || null,
                description: packageForm.description.trim() || null,
                diamonds: Number(packageForm.diamonds || 0),
                price_bdt: Number(packageForm.price_bdt || 0),
                old_price_bdt: packageForm.old_price_bdt ? Number(packageForm.old_price_bdt) : null,
                bonus_diamonds: Number(packageForm.bonus_diamonds || 0),
                category: packageForm.category,
                eta_text: packageForm.eta_text.trim() || null,
                sort_order: parseSortOrder(packageForm.sort_order, siblingCount + 1),
                is_popular: packageForm.is_popular,
                is_active: packageForm.is_active,
                updated_at: new Date().toISOString(),
            };
            const query = packageForm.id ? supabase.from("packages").update(payload).eq("id", packageForm.id) : supabase.from("packages").insert(payload);
            const { error } = await query;
            if (error)
                throw new Error(error.message);
            setPackageForm(createEmptyPackageForm(categories[0]?.id || ""));
            setActiveModal(null);
            toast.success(packageForm.id ? "Package updated." : "Package created.");
        });
    }
    async function deleteSection(id) {
        if (schemaError) {
            toast.error(schemaError);
            return;
        }
        await withSaving(async () => {
            const { error: categoriesDeleteError } = await supabase.from("categories").delete().eq("section_id", id);
            if (categoriesDeleteError)
                throw new Error(categoriesDeleteError.message);
            const { error } = await supabase.from("sections").delete().eq("id", id);
            if (error)
                throw new Error(error.message);
            if (sectionForm.id === id)
                setSectionForm(createEmptySectionForm());
            if (activeModal === "section")
                setActiveModal(null);
            toast.success("Section deleted.");
        });
    }
    async function deleteCategory(id) {
        if (schemaError) {
            toast.error(schemaError);
            return;
        }
        await withSaving(async () => {
            const { error } = await supabase.from("categories").delete().eq("id", id);
            if (error)
                throw new Error(error.message);
            if (categoryForm.id === id)
                setCategoryForm(createEmptyCategoryForm(sections[0]?.id || ""));
            if (activeModal === "category")
                setActiveModal(null);
            toast.success("Category deleted.");
        });
    }
    async function deletePackage(id) {
        await withSaving(async () => {
            const { error } = await supabase.from("packages").delete().eq("id", id);
            if (error)
                throw new Error(error.message);
            if (packageForm.id === id)
                setPackageForm(createEmptyPackageForm(categories[0]?.id || ""));
            if (activeModal === "package")
                setActiveModal(null);
            toast.success("Package deleted.");
        });
    }
    async function confirmDelete() {
        if (!deleteIntent)
            return;
        const intent = deleteIntent;
        setDeleteIntent(null);
        if (intent.kind === "section")
            return deleteSection(intent.id);
        if (intent.kind === "category")
            return deleteCategory(intent.id);
        return deletePackage(intent.id);
    }
    if (loading) {
        return (<div className="admin-panel p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[var(--text-secondary)]">
          <LoaderCircle className="h-4 w-4 animate-spin"/>
          Loading section, category, and package manager...
        </div>
      </div>);
    }
    return (<>
      <div className="space-y-6">
        {schemaError ? (<div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-800">
            {schemaError}
          </div>) : null}

        {showSections ? (<div className="space-y-4">
            <Panel countLabel={`Manage homepage section cards | ${sections.length} section${sections.length === 1 ? "" : "s"}`} title="Homepage Sections" description="Keep every top-level homepage group in one clean board. Add new sections with a popup, then edit or remove them from the cards below." addLabel="Add Section" addDisabled={Boolean(schemaError)} onReload={() => void loadCatalog()} onAdd={openCreateSectionModal} headerStats={<div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-600">
                    Sections: <span className="ml-1 font-semibold text-slate-900">{sections.length}</span>
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-600">
                    Active: <span className="ml-1 font-semibold text-slate-900">{activeSectionsCount}</span>
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-600">
                    Categories: <span className="ml-1 font-semibold text-slate-900">{categories.length}</span>
                  </span>
                </div>}>
              {sections.length ? (<div className="grid grid-cols-1 gap-4">
                  {sections.map((section) => (<ManagerEntry key={section.id} title={section.title} description={section.description || "No section description yet. Add a short explanation to help admins scan faster."} icon={Layers3} iconToneClass="border border-slate-200 bg-slate-50 text-slate-700" chips={<><StatusPill active={section.is_active} label={section.is_active ? "Active" : "Inactive"}/><Pill>Sort #{section.sort_order}</Pill><Pill tone="sky">{categoryCountBySectionId[section.id] || 0} categories</Pill><Pill tone="rose">{section.slug}</Pill></>} extra={<p>Homepage key: <span className="font-semibold text-[var(--text-primary)]">{section.slug}</span></p>} footerLabel="Section actions" actions={<><ActionButton label="Edit" icon={PencilLine} onClick={() => openEditSectionModal(section)}/><ActionButton label="Delete" icon={Trash2} tone="danger" onClick={() => setDeleteIntent({ kind: "section", id: section.id, title: "Delete this section?", message: "This section and every category under it will be removed from the catalog." })}/></>}/>))}
                </div>) : (<div className="admin-empty-state">No sections yet. Create the first homepage section and then assign categories under it.</div>)}
            </Panel>
          </div>) : null}

        {showCategories ? (<div className="space-y-4">
            <Panel countLabel={`Manage category cards | ${categories.length} categor${categories.length === 1 ? "y" : "ies"}`} title="Top-up Categories" description="Every category becomes its own dynamic top-up page. Add and edit them from the popup form while the card grid stays easy to scan." addLabel="Add Category" addDisabled={Boolean(schemaError) || !sections.length} onReload={() => void loadCatalog()} onAdd={openCreateCategoryModal} headerStats={<div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-600">
                    Categories: <span className="ml-1 font-semibold text-slate-900">{categories.length}</span>
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-600">
                    Live: <span className="ml-1 font-semibold text-slate-900">{activeCategoriesCount}</span>
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-600">
                    Packages: <span className="ml-1 font-semibold text-slate-900">{packages.length}</span>
                  </span>
                </div>}>
              {!sections.length ? <div className="mb-5 rounded-[22px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-800">Create a section first. Categories must belong to a homepage section.</div> : null}
              {categories.length ? (<div className="grid grid-cols-1 gap-4">
                  {categories.map((category) => (<ManagerEntry key={category.id} title={category.name} description={category.description || "No directory description yet. Add one to make this card clearer for admins."} icon={FolderKanban} iconToneClass="border border-slate-200 bg-slate-50 text-slate-700" chips={<><StatusPill active={category.is_active} label={category.is_active ? "Active" : "Inactive"}/><Pill tone={getCategoryTonePill(category.theme_tone)}>{category.theme_tone}</Pill><Pill tone="sky">{packageCountByCategoryId[category.id] || 0} packages</Pill><Pill>{sectionNameById[category.section_id] || "No section"}</Pill><Pill tone="rose">{category.badge || category.slug}</Pill></>} extra={<><span>Sort #{category.sort_order}</span><span className="inline-flex items-center gap-2">Image: <span className="font-semibold text-[var(--text-primary)]">{category.image_url ? "Uploaded" : "Not set"}</span></span>{resolveCategoryImageUrl(category.image_url) ? <img src={resolveCategoryImageUrl(category.image_url)} alt={category.name} className="h-10 w-10 rounded-lg border border-slate-200 object-cover"/> : null}<span>Icon: <span className="font-semibold text-[var(--text-primary)]">{category.icon_key}</span></span><Link to={buildCategoryHref(category.slug)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-700">Preview page<ArrowUpRight className="h-4 w-4"/></Link></>} footerLabel="Category actions" actions={<><ActionButton label="Edit" icon={PencilLine} onClick={() => openEditCategoryModal(category)}/><ActionButton label="Delete" icon={Trash2} tone="danger" onClick={() => setDeleteIntent({ kind: "category", id: category.id, title: "Delete this category?", message: "This category and every package inside it will be removed from the live catalog." })}/></>}/>))}
                </div>) : (<div className="admin-empty-state">No categories yet. Create your first category to unlock dynamic top-up pages.</div>)}
            </Panel>
          </div>) : null}

        {showPackages ? (<div className="space-y-4">
            <Panel countLabel={`Manage package cards | ${packages.length} package${packages.length === 1 ? "" : "s"}`} title="Package Library" description="Handle pricing, bonus amounts, tier labels, and active status from one board. New packages now open in a popup instead of an inline form." addLabel="Add Package" addDisabled={Boolean(schemaError) || !categories.length} onReload={() => void loadCatalog()} onAdd={openCreatePackageModal} headerStats={<div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-600">
                    Packages: <span className="ml-1 font-semibold text-slate-900">{packages.length}</span>
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-600">
                    Active: <span className="ml-1 font-semibold text-slate-900">{activePackagesCount}</span>
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-600">
                    Popular: <span className="ml-1 font-semibold text-slate-900">{popularPackagesCount}</span>
                  </span>
                </div>}>
              {!categories.length ? <div className="mb-5 rounded-[22px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-800">Create a category first. Packages must belong to a category.</div> : null}
              {packages.length ? (<div className="grid grid-cols-1 gap-4">
                  {packages.map((pkg) => {
                    const packageCategory = categoryById[pkg.category_id];
                    const packageSectionName = packageCategory ? sectionNameById[packageCategory.section_id] : "No section";
                    return (<ManagerEntry key={pkg.id} title={pkg.name} description={pkg.description || "No package description yet. Add a short note to explain this offer."} icon={Package2} iconToneClass="border border-slate-200 bg-slate-50 text-slate-700" chips={<><StatusPill active={pkg.is_active} label={pkg.is_active ? "Active" : "Inactive"}/>{pkg.is_popular ? <Pill tone="rose">Popular</Pill> : null}<Pill tone={getPackageTierPill(pkg.category)}>{pkg.category}</Pill><Pill tone="sky">{pkg.diamonds} units</Pill>{pkg.badge ? <Pill>{pkg.badge}</Pill> : null}</>} extra={<><span>{categoryNameById[pkg.category_id] || "Unknown category"}</span><span>{packageSectionName}</span><span>Sort #{pkg.sort_order}</span><span className="font-semibold text-[var(--text-primary)]">{formatCurrency(Number(pkg.price_bdt))}{pkg.old_price_bdt ? <span className="ml-2 text-sm font-medium text-slate-400 line-through">{formatCurrency(Number(pkg.old_price_bdt))}</span> : null}</span><span>Bonus: {pkg.bonus_diamonds}</span><span>ETA: {pkg.eta_text || "Not set"}</span></>} footerLabel="Package actions" actions={<><ActionButton label="Edit" icon={PencilLine} onClick={() => openEditPackageModal(pkg)}/><ActionButton label="Delete" icon={Trash2} tone="danger" onClick={() => setDeleteIntent({ kind: "package", id: pkg.id, title: "Delete this package?", message: "This package will be removed from its category card list immediately." })}/></>}/>);
                })}
                </div>) : (<div className="admin-empty-state">No packages yet. Add packages under a category and the new top-up page will work automatically.</div>)}
            </Panel>
          </div>) : null}

      </div>

      <AdminModal open={activeModal === "section"} onClose={() => setActiveModal(null)} title={sectionForm.id ? "Edit Section" : "Add Section"} widthClass="max-w-2xl">
        <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); void saveSection(); }}>
          <p className="text-sm leading-7 text-[var(--text-secondary)]">Keep homepage groups organized with a clean popup form instead of an always-open editor.</p>
          <FormField label="Section Title"><input value={sectionForm.title} onChange={(event) => setSectionForm((current) => ({ ...current, title: event.target.value }))} className="input-shell"/></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Slug"><input value={sectionForm.slug} onChange={(event) => setSectionForm((current) => ({ ...current, slug: event.target.value }))} placeholder="free-fire-service" className="input-shell"/></FormField>
            <FormField label="Sort Order"><input value={sectionForm.sort_order} onChange={(event) => setSectionForm((current) => ({ ...current, sort_order: event.target.value }))} inputMode="numeric" className="input-shell"/></FormField>
          </div>
          <FormField label="Description"><textarea value={sectionForm.description} onChange={(event) => setSectionForm((current) => ({ ...current, description: event.target.value }))} rows={4} className="input-shell min-h-[140px] resize-y"/></FormField>
          <ToggleTile label="Active Section" checked={sectionForm.is_active} onChange={(checked) => setSectionForm((current) => ({ ...current, is_active: checked }))}/>
          <ModalActions submitLabel={sectionForm.id ? "Save Section" : "Create Section"} saving={saving} disabled={Boolean(schemaError)} onReset={() => setSectionForm(createEmptySectionForm())}/>
        </form>
      </AdminModal>

      <AdminModal open={activeModal === "category"} onClose={() => setActiveModal(null)} title={categoryForm.id ? "Edit Category" : "Add Category"} widthClass="max-w-4xl">
        <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); void saveCategory(); }}>
          <p className="text-sm leading-7 text-[var(--text-secondary)]">Build dynamic top-up pages in a popup workflow. The page card stays clean while the full form opens only when needed.</p>
          {!sections.length ? <div className="rounded-[22px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-800">Create a section first. Categories must belong to a homepage section.</div> : null}
          <div className="grid gap-4 lg:grid-cols-2">
            <FormField label="Category Name"><input value={categoryForm.name} onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))} className="input-shell"/></FormField>
            <FormField label="Section"><select value={categoryForm.section_id} onChange={(event) => setCategoryForm((current) => ({ ...current, section_id: event.target.value }))} className="input-shell"><option value="">Select section</option>{sections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}</select></FormField>
            <FormField label="Slug"><input value={categoryForm.slug} onChange={(event) => setCategoryForm((current) => ({ ...current, slug: event.target.value }))} placeholder="free-fire" className="input-shell"/></FormField>
            <FormField label="Sort Order"><input value={categoryForm.sort_order} onChange={(event) => setCategoryForm((current) => ({ ...current, sort_order: event.target.value }))} inputMode="numeric" className="input-shell"/></FormField>
            <FormField label="Badge"><input value={categoryForm.badge} onChange={(event) => setCategoryForm((current) => ({ ...current, badge: event.target.value }))} className="input-shell"/></FormField>
            <FormField label="Icon"><select value={categoryForm.icon_key} onChange={(event) => setCategoryForm((current) => ({ ...current, icon_key: event.target.value }))} className="input-shell">{categoryIconOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></FormField>
            <FormField label="Theme Tone"><select value={categoryForm.theme_tone} onChange={(event) => setCategoryForm((current) => ({ ...current, theme_tone: event.target.value }))} className="input-shell">{categoryToneOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></FormField>
            <div className="flex items-end"><ToggleTile label="Active Category" checked={categoryForm.is_active} onChange={(checked) => setCategoryForm((current) => ({ ...current, is_active: checked }))}/></div>
            <FormField label="Directory Description" className="lg:col-span-2"><textarea value={categoryForm.description} onChange={(event) => setCategoryForm((current) => ({ ...current, description: event.target.value }))} rows={3} className="input-shell min-h-[120px] resize-y"/></FormField>
            <FormField label="Image URL" className="lg:col-span-2">
              <input value={categoryForm.image_url} onChange={(event) => setCategoryForm((current) => ({ ...current, image_url: event.target.value }))} placeholder="https://..." className="input-shell"/>
            </FormField>
            <FormField label="Upload Image" className="lg:col-span-2">
              <input type="file" accept="image/*" className="input-shell" onChange={(event) => {
            const file = event.target.files?.[0] || null;
            setCategoryImageFile(file);
            setCategoryImagePreview(file ? URL.createObjectURL(file) : categoryForm.image_url || "");
        }}/>
                  <div className="mt-3 flex items-center gap-3">
                {categoryImagePreview ? (<img src={resolveCategoryImageUrl(categoryImagePreview) || categoryImagePreview} alt="Category preview" className="h-16 w-16 rounded-xl border border-slate-200 object-cover"/>) : (<div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white text-slate-400">
                    <FolderKanban className="h-5 w-5"/>
                  </div>)}
                <button type="button" className="btn-outline" onClick={() => {
            setCategoryImageFile(null);
            setCategoryImagePreview("");
            setCategoryForm((current) => ({ ...current, image_url: "" }));
        }}>
                  Remove Image
                </button>
              </div>
            </FormField>
            <FormField label="Hero Title" className="lg:col-span-2"><input value={categoryForm.hero_title} onChange={(event) => setCategoryForm((current) => ({ ...current, hero_title: event.target.value }))} className="input-shell"/></FormField>
            <FormField label="Hero Subtitle" className="lg:col-span-2"><textarea value={categoryForm.hero_subtitle} onChange={(event) => setCategoryForm((current) => ({ ...current, hero_subtitle: event.target.value }))} rows={3} className="input-shell min-h-[120px] resize-y"/></FormField>
            <FormField label="Instructions (one per line)" className="lg:col-span-2"><textarea value={categoryForm.instructions_text} onChange={(event) => setCategoryForm((current) => ({ ...current, instructions_text: event.target.value }))} rows={5} className="input-shell min-h-[150px] resize-y"/></FormField>
            <FormField label="Form Fields JSON" className="lg:col-span-2"><textarea value={categoryForm.form_fields_text} onChange={(event) => setCategoryForm((current) => ({ ...current, form_fields_text: event.target.value }))} rows={9} className="input-shell min-h-[240px] resize-y font-mono text-sm"/></FormField>
          </div>
          <ModalActions submitLabel={categoryForm.id ? "Save Category" : "Create Category"} saving={saving} disabled={Boolean(schemaError) || !sections.length} onReset={() => setCategoryForm(createEmptyCategoryForm(sections[0]?.id || ""))}/>
        </form>
      </AdminModal>

      <AdminModal open={activeModal === "package"} onClose={() => setActiveModal(null)} title={packageForm.id ? "Edit Package" : "Add Package"} widthClass="max-w-3xl">
        <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); void savePackage(); }}>
          <p className="text-sm leading-7 text-[var(--text-secondary)]">Add package offers with a focused popup instead of keeping a full inline editor open on the page.</p>
          {!categories.length ? <div className="rounded-[22px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-800">Create a category first. Packages must belong to a category.</div> : null}
          <div className="grid gap-4 lg:grid-cols-2">
            <FormField label="Top-up Category"><select value={packageForm.category_id} onChange={(event) => setPackageForm((current) => ({ ...current, category_id: event.target.value }))} className="input-shell"><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></FormField>
            <FormField label="Package Name"><input value={packageForm.name} onChange={(event) => setPackageForm((current) => ({ ...current, name: event.target.value }))} className="input-shell"/></FormField>
            <FormField label="Badge"><input value={packageForm.badge} onChange={(event) => setPackageForm((current) => ({ ...current, badge: event.target.value }))} className="input-shell"/></FormField>
            <FormField label="Sort Order"><input value={packageForm.sort_order} onChange={(event) => setPackageForm((current) => ({ ...current, sort_order: event.target.value }))} inputMode="numeric" className="input-shell"/></FormField>
            <FormField label="Package Tier"><select value={packageForm.category} onChange={(event) => setPackageForm((current) => ({ ...current, category: event.target.value }))} className="input-shell"><option value="starter">Starter</option><option value="popular">Popular</option><option value="premium">Premium</option></select></FormField>
            <FormField label="ETA Text"><input value={packageForm.eta_text} onChange={(event) => setPackageForm((current) => ({ ...current, eta_text: event.target.value }))} placeholder="5-7 min" className="input-shell"/></FormField>
            <FormField label="Description" className="lg:col-span-2"><textarea value={packageForm.description} onChange={(event) => setPackageForm((current) => ({ ...current, description: event.target.value }))} rows={3} className="input-shell min-h-[120px] resize-y"/></FormField>
            <FormField label="Diamonds / Units"><input value={packageForm.diamonds} onChange={(event) => setPackageForm((current) => ({ ...current, diamonds: event.target.value }))} className="input-shell"/></FormField>
            <FormField label="Bonus Diamonds"><input value={packageForm.bonus_diamonds} onChange={(event) => setPackageForm((current) => ({ ...current, bonus_diamonds: event.target.value }))} className="input-shell"/></FormField>
            <FormField label="Price"><input value={packageForm.price_bdt} onChange={(event) => setPackageForm((current) => ({ ...current, price_bdt: event.target.value }))} className="input-shell"/></FormField>
            <FormField label="Old Price"><input value={packageForm.old_price_bdt} onChange={(event) => setPackageForm((current) => ({ ...current, old_price_bdt: event.target.value }))} className="input-shell"/></FormField>
            <ToggleTile label="Popular Package" checked={packageForm.is_popular} onChange={(checked) => setPackageForm((current) => ({ ...current, is_popular: checked }))}/>
            <ToggleTile label="Active Package" checked={packageForm.is_active} onChange={(checked) => setPackageForm((current) => ({ ...current, is_active: checked }))}/>
          </div>
          <ModalActions submitLabel={packageForm.id ? "Save Package" : "Create Package"} saving={saving} disabled={Boolean(schemaError) || !categories.length} onReset={() => setPackageForm(createEmptyPackageForm(categories[0]?.id || ""))}/>
        </form>
      </AdminModal>

      <ConfirmationDialog open={Boolean(deleteIntent)} title={deleteIntent?.title || "Delete item?"} message={deleteIntent?.message || ""} confirmText="Delete" isDangerous onCancel={() => setDeleteIntent(null)} onConfirm={() => void confirmDelete()}/>
    </>);
}
