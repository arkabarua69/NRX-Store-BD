import { useMemo, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "./Footer";
import { MobileStickyTopUpBar } from "./MobileStickyTopUpBar";
import { Navbar } from "./Navbar";
import { WhatsAppFloatingButton } from "./WhatsAppFloatingButton";
import { useSiteAds } from "../../hooks/useSiteAds";
export function SiteLayout() {
    const location = useLocation();
    const isHomePage = location.pathname === "/" || location.pathname === "/home";
    const isAdminRoute = location.pathname.startsWith("/admin");
    const { activeAds } = useSiteAds();
    const [dismissedAdId, setDismissedAdId] = useState(null);
    const activeAd = activeAds[0] || null;
    const adKey = activeAd?.id || "";
    const showAd = useMemo(() => {
        if (!activeAd) {
            return false;
        }
        const stored = window.localStorage.getItem(`diamondbd-ad-dismissed:${adKey}`) === "true";
        return !stored && dismissedAdId !== activeAd.id;
    }, [adKey, activeAd, dismissedAdId]);
    return (<div className={`min-h-screen text-[var(--text-primary)] brand-page-bg`}>
      {isAdminRoute ? null : (<div className="fixed inset-x-0 top-0 z-50">
          {showAd ? (<div className="border-b border-slate-200 text-white" style={{ backgroundColor: activeAd.bgColor || "#0f172a" }}>
              <div className="section-shell flex h-9 items-center justify-between gap-3 text-xs sm:text-sm">
                <a href={activeAd.linkUrl || "#"} target={activeAd.linkUrl ? "_blank" : undefined} rel={activeAd.linkUrl ? "noreferrer" : undefined} className="flex min-w-0 items-center gap-2 truncate">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-300"/>
                  <span className="truncate">{activeAd.adText}</span>
                </a>
                <button type="button" className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20" aria-label="Dismiss ad" onClick={() => {
                    window.localStorage.setItem(`diamondbd-ad-dismissed:${adKey}`, "true");
                    setDismissedAdId(activeAd.id);
                }}>
                  <X className="h-3.5 w-3.5"/>
                </button>
              </div>
            </div>) : null}
          <Navbar />
        </div>)}
      <main className={isAdminRoute ? "" : showAd ? "pt-[5.25rem] sm:pt-[5.75rem]" : "pt-16 sm:pt-[4.5rem]"}>
        <Outlet />
      </main>
      {isHomePage || isAdminRoute ? null : <MobileStickyTopUpBar />}
      {isAdminRoute ? null : <WhatsAppFloatingButton />}
      {isAdminRoute ? null : <Footer />}
    </div>);
}
