import { useEffect, useMemo, useState } from "react";
import { FaDiscord, FaFacebookF, FaTelegramPlane, FaYoutube } from "react-icons/fa";
import { Link } from "react-router-dom";
import { Seo } from "../components/common/Seo";
import { useBanners } from "../hooks/useBanners";
import { useCommunityLinks } from "../hooks/useCommunityLinks";
import { useSettings } from "../hooks/useSettings";
import { DEFAULT_OG_IMAGE } from "../lib/seo";
import { useTopUpCatalog } from "../hooks/useTopUpCatalog";
import { buildCategoryHref, getCategoryIcon, getCategoryTone, resolveCategoryImageUrl } from "../lib/topupCatalog";
const flashOffers = [
    { title: "Flash Deal 25% Off", label: "Hot Drop", cta: "View today's offer" },
    { title: "Weekly Pass Bonus", label: "Limited", cta: "Claim it now" },
    { title: "Premium Apps Save More", label: "Bundle", cta: "Get the best value" },
];
const socialCards = [
    { title: "Discord", href: "", icon: FaDiscord, iconClassName: "bg-[#dbeafe] text-[var(--primary)]", cardClassName: "hover:border-blue-200 hover:shadow-[0_18px_40px_rgba(37,99,235,0.12)]" },
    { title: "Telegram", href: "https://t.me/", icon: FaTelegramPlane, iconClassName: "bg-[#dbeafe] text-[#0284c7]", cardClassName: "hover:border-sky-200 hover:shadow-[0_18px_40px_rgba(14,165,233,0.16)]" },
    { title: "YouTube", href: "https://youtube.com/", icon: FaYoutube, iconClassName: "bg-[#fee2e2] text-[#dc2626]", cardClassName: "hover:border-red-200 hover:shadow-[0_18px_40px_rgba(239,68,68,0.16)]" },
    { title: "Facebook", href: "https://facebook.com/", icon: FaFacebookF, iconClassName: "bg-[#dbeafe] text-[#2563eb]", cardClassName: "hover:border-blue-200 hover:shadow-[0_18px_40px_rgba(59,130,246,0.16)]" },
];
function SectionHeader({ title }) {
    return (<div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-slate-200"/>
      <h2 className="shrink-0 text-center text-[11px] font-extrabold uppercase tracking-[0.32em] text-slate-500 sm:text-xs">
        {title}
      </h2>
      <div className="h-px flex-1 bg-slate-200"/>
    </div>);
}
export function HomePage() {
    const { settings } = useSettings();
    const { activeBanners } = useBanners();
    const { activeLinks: communityLinks } = useCommunityLinks();
    const { sections, categories, error: catalogError, loading: catalogLoading } = useTopUpCatalog();
    const [bannerIndex, setBannerIndex] = useState(0);
    const siteName = settings.site_name || "TopUp Express";
    const discordLink = communityLinks.find((link) => link.platformName === "discord") || null;
    const discordHref = discordLink?.linkUrl || "https://discord.gg/dUQuwW7Df9";
    const followUsCards = socialCards.map((card) => card.title === "Discord" ? { ...card, href: discordHref, title: "Discord" } : card);
    const seoDescription = settings.seo_description ||
        "Fast game top-up and premium digital subscriptions in Bangladesh with instant ordering, trusted support, and a mobile-first shopping experience.";
    const ogImage = settings.og_image_url || DEFAULT_OG_IMAGE;
    const hasBanners = activeBanners.length > 0;
    useEffect(() => {
        if (!activeBanners.length) {
            return;
        }
        const timer = window.setInterval(() => {
            setBannerIndex((current) => (current + 1) % activeBanners.length);
        }, 4500);
        return () => window.clearInterval(timer);
    }, [activeBanners]);
    const categorySections = useMemo(() => {
        return sections
            .map((section) => ({
            id: section.id,
            slug: section.slug,
            title: section.title,
            items: categories.filter((category) => category.sectionId === section.id),
        }))
            .filter((section) => section.items.length);
    }, [categories, sections]);
    return (<>
      <Seo title={`Game Top-Up & Digital Subscription Shop - ${siteName}`} description={seoDescription} keywords="game top up, digital subscription, free fire top up, app premium, bangladesh top up shop" canonicalPath="/" image={ogImage}/>

      <div id="top" className="relative isolate overflow-hidden bg-white text-slate-950">

        <main>
          <section className="section-shell scroll-mt-24 pt-6 pb-8 sm:pt-8 sm:pb-10">
            <div className="relative overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-sm">
              <div className="relative min-h-[280px] sm:min-h-[340px] lg:min-h-[380px]">
                {hasBanners ? (activeBanners.map((banner, index) => (<div key={banner.id} className={`absolute inset-0 transition-all duration-700 ease-in-out ${index === bannerIndex % activeBanners.length ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={index !== bannerIndex % activeBanners.length}>
                      <img src={banner.imageUrl} alt={`Homepage banner ${index + 1}`} className="h-full w-full object-cover object-center transition-transform duration-700" loading={index === 0 ? "eager" : "lazy"} decoding="async"/>
                    </div>))) : (<div className="absolute inset-0 bg-slate-100"/>)}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(15,23,42,0.12))]"/>
                <div className="relative z-10 flex min-h-[280px] items-end px-4 py-4 sm:min-h-[340px] sm:px-6 sm:py-5 lg:min-h-[380px]">
                  <div className="w-full">
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <Link to="/topup" className="btn-primary">
                        Order Now
                      </Link>
                      <a href="#categories" className="btn-outline bg-white/95">
                        Browse Categories
                      </a>
                    </div>
                    <div className="mt-4 flex justify-center">
                      {activeBanners.length > 1
            ? activeBanners.map((banner, index) => (<button key={banner.id} type="button" onClick={() => setBannerIndex(index)} className={`h-2.5 rounded-full transition-all duration-300 ${index === bannerIndex % activeBanners.length ? "w-8 bg-[var(--primary)]" : "w-2.5 bg-slate-300 hover:bg-slate-400"}`} aria-label={`Show banner ${index + 1}`}/>))
            : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="section-shell pb-8 sm:pb-10">
            <SectionHeader title="Flash Sale"/>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {flashOffers.map((offer) => (<Link key={offer.title} to="/topup" className="rounded-[18px] border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:border-blue-200 hover:bg-slate-50">
                  <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[var(--primary)]">{offer.label}</p>
                  <p className="mt-2 text-sm font-bold text-slate-950">{offer.title}</p>
                  <p className="mt-2 text-xs text-slate-500">{offer.cta}</p>
                </Link>))}
            </div>
          </section>

          <section id="categories" className="section-shell space-y-8 pb-12">
            {catalogError ? (<div className="rounded-[24px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-800 shadow-[0_14px_30px_rgba(245,158,11,0.08)]">
                {catalogError}
              </div>) : null}
            {catalogLoading && !categorySections.length ? (<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {Array.from({ length: 6 }).map((_, index) => (<div key={`category-loading-${index}`} className="rounded-[18px] border border-slate-200 bg-white p-3 shadow-sm">
                    <div className="aspect-square animate-pulse rounded-[20px] bg-slate-100"/>
                    <div className="mt-3 h-4 animate-pulse rounded-full bg-slate-100"/>
                    <div className="mt-2 h-3 animate-pulse rounded-full bg-slate-100"/>
                  </div>))}
              </div>) : (categorySections.map((section) => (<div key={section.id}>
                  <SectionHeader title={section.title}/>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {section.items.map((category) => {
                const Icon = getCategoryIcon(category.iconKey);
                const tone = getCategoryTone(category.themeTone);
                return (<Link key={category.id} to={buildCategoryHref(category.slug)} className="group rounded-[18px] border border-slate-200 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-blue-200">
                          <div className={`flex aspect-square items-center justify-center overflow-hidden rounded-[18px] border border-white/80 ${tone.artClassName}`}>
                            <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
                              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 shadow-sm transition duration-300 group-hover:scale-105">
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
                  </div>
                </div>)))}
          </section>

          <section id="community" className="section-shell pb-12">
            <div className="rounded-[20px] bg-[var(--primary)] px-5 py-5 text-white shadow-sm sm:px-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/12">
                    <FaDiscord className="h-8 w-8"/>
                  </div>
                  <div className="max-w-3xl">
                    <p className="text-[11px] font-black uppercase tracking-[0.28em] text-white/75">Community</p>
                    <h2 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Join our Discord community for updates, support, and announcements</h2>
                    <p className="mt-2 text-sm leading-6 text-white/85 sm:text-base">Get the latest updates, quick help, and community announcements in one place.</p>
                  </div>
                </div>
                <a href={discordHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[var(--primary)] transition duration-300 hover:bg-slate-50">
                  Join Now
                </a>
              </div>
            </div>
          </section>

          <section className="section-shell pb-14">
            <SectionHeader title="Follow Us"/>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {followUsCards.map((card) => {
            const Icon = card.icon;
            return (<a key={card.title} href={card.href} target="_blank" rel="noreferrer" className={`rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-1 ${card.cardClassName}`}>
                    <div className="flex items-center gap-4">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${card.iconClassName}`}>
                        <Icon />
                      </div>
                      <div>
                        <p className="text-lg font-black text-slate-950">{card.title}</p>
                        <p className="text-sm text-slate-500">Join, follow & message</p>
                      </div>
                    </div>
                  </a>);
        })}
            </div>
          </section>
        </main>
      </div>
    </>);
}
