import { Gem, Menu, ShoppingCart, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useSettings } from "../../hooks/useSettings";
import { getNavigationContent } from "../../lib/dynamicContent";
const primaryLinks = [
    { to: "/", key: "home" },
    { to: "/topup", key: "topup" },
    { to: "/track", key: "track" },
    { to: "/blog", key: "blog" },
];
export function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { settings } = useSettings();
    const content = getNavigationContent(settings, "en");
    const siteName = settings.site_name || "NRX Store";
    const closeMobileMenu = () => setMobileOpen(false);
    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileOpen]);
    return (<>
      <nav className="w-full border-b border-slate-200 bg-white">
        <div className="section-shell flex h-16 items-center justify-between gap-4 sm:h-18">
          <Link to="/" onClick={closeMobileMenu} className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
              <Gem className="h-5 w-5"/>
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-black tracking-tight text-slate-950">{siteName}</p>
              <p className="truncate text-xs font-medium text-slate-500">{content.brandTagline}</p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {primaryLinks.map((link) => (<NavLink key={link.to} to={link.to} end={link.to === "/"} className={({ isActive }) => `text-sm font-semibold transition ${isActive ? "text-[var(--primary)]" : "text-slate-600 hover:text-[var(--primary)]"}`}>
                {content.nav[link.key]}
              </NavLink>))}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link to="/topup" className="btn-primary min-h-11 px-5">
              <ShoppingCart className="h-4 w-4"/>
              Order Now
            </Link>
          </div>

          <button type="button" aria-label="Open mobile menu" className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-[var(--text-primary)] md:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5"/>
          </button>
        </div>
      </nav>

      <div className={`fixed inset-0 z-50 md:hidden ${mobileOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 bg-slate-950/40 transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0"}`} onClick={closeMobileMenu}/>
        <div className={`absolute inset-y-0 right-0 flex w-full flex-col bg-white transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
                  <Gem className="h-5 w-5"/>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-950">{siteName}</p>
                  <p className="text-xs text-slate-500">{content.brandTagline}</p>
                </div>
              </div>
              <button type="button" aria-label="Close mobile menu" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600" onClick={closeMobileMenu}>
                <X className="h-5 w-5"/>
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between px-6 py-6">
            <div className="space-y-2">
              {primaryLinks.map((link) => (<NavLink key={link.to} to={link.to} end={link.to === "/"} onClick={closeMobileMenu} className={({ isActive }) => `block rounded-xl px-4 py-3 text-base font-semibold transition ${isActive ? "bg-[var(--primary-ghost)] text-[var(--primary)]" : "text-[var(--text-primary)] hover:bg-slate-50"}`}>
                  {content.nav[link.key]}
                </NavLink>))}
            </div>

            <div className="pt-4">
                <Link to="/topup" onClick={closeMobileMenu} className="btn-primary w-full justify-center">
                  <ShoppingCart className="h-4 w-4"/>
                  Order Now
                </Link>
            </div>
          </div>
        </div>
      </div>
    </>);
}
