import { Link } from "react-router-dom";
import { buildCategoryHref, getCategoryIcon, getCategoryTone, resolveCategoryImageUrl } from "../../lib/topupCatalog";
function SectionHeader({ title }) {
    return (<div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-slate-200"/>
      <h2 className="shrink-0 text-center text-[11px] font-extrabold uppercase tracking-[0.32em] text-slate-500 sm:text-xs">
        {title}
      </h2>
      <div className="h-px flex-1 bg-slate-200"/>
    </div>);
}
export function TopUpCategoryDirectory({ sections, categories, loading = false }) {
    const groups = sections
        .map((section) => ({
        section,
        items: categories.filter((category) => category.sectionId === section.id),
    }))
        .filter((group) => group.items.length);
    if (loading && !groups.length) {
        return (<div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (<div key={`loading-${index}`} className="panel-shell-soft p-3">
            <div className="aspect-square animate-pulse rounded-[20px] bg-slate-100"/>
            <div className="mt-3 h-4 animate-pulse rounded-full bg-slate-100"/>
            <div className="mt-2 h-3 animate-pulse rounded-full bg-slate-100"/>
          </div>))}
      </div>);
    }
    if (!loading && !groups.length) {
        return (<div className="panel-shell-soft p-6 text-center">
        <p className="text-lg font-black text-slate-950">No active categories yet</p>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Create a section and category from the admin panel and it will appear here automatically.
        </p>
      </div>);
    }
    return (<div className="space-y-8">
      {groups.map(({ section, items }) => (<div key={section.id}>
          <SectionHeader title={section.title}/>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {items.map((category) => {
                const Icon = getCategoryIcon(category.iconKey);
                const tone = getCategoryTone(category.themeTone);
                return (<Link key={category.id} to={buildCategoryHref(category.slug)} className="group panel-shell-soft p-3 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_22px_44px_rgba(79,70,229,0.12)]">
                  <div className={`flex aspect-square items-center justify-center rounded-[20px] border border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ${tone.artClassName}`}>
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[20px]">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 shadow-sm transition duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5"/>
                      </div>
                      {resolveCategoryImageUrl(category.imageUrl) ? (<img src={resolveCategoryImageUrl(category.imageUrl)} alt={category.name} className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" decoding="async" onError={(event) => {
                            event.currentTarget.classList.add("hidden");
                        }}/>) : null}
                    </div>
                  </div>
                  <div className="pt-3 text-center">
                    <p className="text-[13px] font-bold text-slate-950">{category.name}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.26em] text-slate-400">
                      {category.badge || category.slug}
                    </p>
                  </div>
                </Link>);
            })}

            {loading
                ? Array.from({ length: 4 }).map((_, index) => (<div key={`loading-${index}`} className="panel-shell-soft p-3">
                    <div className="aspect-square animate-pulse rounded-[20px] bg-slate-100"/>
                    <div className="mt-3 h-4 animate-pulse rounded-full bg-slate-100"/>
                    <div className="mt-2 h-3 animate-pulse rounded-full bg-slate-100"/>
                  </div>))
                : null}
          </div>
        </div>))}
    </div>);
}
