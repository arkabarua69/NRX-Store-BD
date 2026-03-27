import { Bell, FolderKanban, LayoutDashboard, Layers3, Menu, Package2, ReceiptText, Settings2, Store, X, } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { setAdminAuthenticated } from "../../lib/adminAuth";
const navItems = [
    { to: "/admin/overview", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/orders", label: "Orders", icon: ReceiptText },
    { to: "/admin/sections", label: "Sections", icon: Layers3 },
    { to: "/admin/categories", label: "Categories", icon: FolderKanban },
    { to: "/admin/packages", label: "Packages", icon: Package2 },
    { to: "/admin/settings", label: "Settings", icon: Settings2 },
];
const titleMap = {
    "/admin/overview": { title: "Dashboard", breadcrumb: "Dashboard" },
    "/admin/orders": { title: "Orders", breadcrumb: "Orders" },
    "/admin/contacts": { title: "Contacts", breadcrumb: "Contacts" },
    "/admin/sections": { title: "Sections", breadcrumb: "Sections" },
    "/admin/categories": { title: "Categories", breadcrumb: "Categories" },
    "/admin/packages": { title: "Packages", breadcrumb: "Packages" },
    "/admin/settings": { title: "Settings", breadcrumb: "Settings" },
};
function SidebarNav(props) {
    return (<nav className="mt-4 space-y-1">
      {navItems.map((item) => {
            const Icon = item.icon;
            return (<NavLink key={item.to} to={item.to} onClick={props.onNavigate} title={props.collapsed ? item.label : undefined} className={({ isActive }) => `group flex items-center rounded-xl px-4 py-4 text-base font-medium transition ${isActive ? "bg-[var(--primary)] text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"} ${props.collapsed ? "justify-center" : "gap-3"}`}>
            <Icon className="h-4 w-4 shrink-0"/>
            <span className={`sidebar-label transition-all duration-200 ${props.collapsed ? "w-0 overflow-hidden opacity-0" : "w-auto opacity-100"}`}>
              {item.label}
            </span>
          </NavLink>);
        })}
    </nav>);
}
export function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        if (typeof window === "undefined")
            return false;
        return window.localStorage.getItem("adminSidebarCollapsed") === "true";
    });
    const pageMeta = useMemo(() => titleMap[location.pathname] || { title: "Admin", breadcrumb: "Admin" }, [location.pathname]);
    useEffect(() => {
        window.localStorage.setItem("adminSidebarCollapsed", String(sidebarCollapsed));
    }, [sidebarCollapsed]);
    function handleLogout() {
        setAdminAuthenticated(false);
        navigate("/admin/login", { replace: true });
    }
    return (<div className="min-h-screen bg-slate-50 text-slate-950">
      <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col overflow-hidden border-r border-slate-200 bg-white transition-all duration-300 lg:flex ${sidebarCollapsed ? "w-[84px]" : "w-72"}`}>
        <div className={`flex h-16 items-center border-b border-slate-200 ${sidebarCollapsed ? "justify-center px-2" : "gap-3 px-5"}`}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
            <Store className="h-5 w-5"/>
          </div>
          <div className={sidebarCollapsed ? "hidden" : "block"}>
            <p className="text-sm font-semibold text-slate-900">NRX Admin</p>
            <p className="text-xs text-slate-500">Control panel</p>
          </div>
        </div>

        <div className={`flex-1 px-4 py-5 ${sidebarCollapsed ? "px-2" : ""}`}>
          <SidebarNav collapsed={sidebarCollapsed}/>
        </div>
      </aside>

      <div className={`min-h-screen transition-[margin-left] duration-300 ${sidebarCollapsed ? "lg:ml-[84px]" : "lg:ml-72"}`}>
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => {
            if (window.innerWidth >= 1024) {
                setSidebarCollapsed((current) => !current);
                return;
            }
            setMobileMenuOpen(true);
        }} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700" aria-label="Toggle sidebar">
                <Menu className="h-5 w-5"/>
              </button>
              <div>
                <div className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">{pageMeta.breadcrumb}</div>
                <h1 className="text-xl font-semibold text-slate-900">{pageMeta.title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-3 lg:flex">
                <Link to="/" className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                  Preview Site
                </Link>
                <button type="button" onClick={handleLogout} className="inline-flex h-12 items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--primary-hover)]">
                  Logout
                </button>
              </div>
              <button type="button" className="hidden h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 sm:inline-flex">
                <Bell className="h-5 w-5"/>
              </button>
              <div className="hidden h-12 w-12 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-semibold text-white sm:flex">
                A
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      {mobileMenuOpen ? (<div className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="h-full w-[86vw] max-w-sm bg-white p-4" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
                  <Store className="h-5 w-5"/>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">NRX Admin</p>
                  <p className="text-xs text-slate-500">Control panel</p>
                </div>
              </div>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="rounded-xl border border-slate-200 p-2 text-slate-600">
                <X className="h-5 w-5"/>
              </button>
            </div>
            <SidebarNav collapsed={false} onNavigate={() => setMobileMenuOpen(false)}/>
            <div className="mt-6 space-y-3 border-t border-slate-200 pt-4">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Preview Site
              </Link>
              <button type="button" onClick={handleLogout} className="w-full rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--primary-hover)]">
                Logout
              </button>
            </div>
          </div>
        </div>) : null}
    </div>);
}
