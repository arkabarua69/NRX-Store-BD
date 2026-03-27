import { ArrowRight, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Seo } from "../components/common/Seo";
import { useSettings } from "../hooks/useSettings";
import { DEFAULT_OG_IMAGE } from "../lib/seo";
export function NotFoundPage() {
    const { settings } = useSettings();
    const siteName = settings.site_name || "NRX Store";
    const copy = {
        title: "Page Not Found",
        description: "The page you are looking for is not here. Jump back to the storefront or head straight into the top-up flow.",
        backHome: "Back Home",
        topup: "Start Top Up",
    };
    return (<>
      <Seo title={`${copy.title} - ${siteName}`} description={copy.description} canonicalPath="/404" image={DEFAULT_OG_IMAGE}/>
      <div className="section-shell py-16 sm:py-24">
        <div className="mx-auto max-w-3xl rounded-[32px] border border-indigo-200 bg-[linear-gradient(180deg,#eef2ff,#ffffff)] p-8 text-center shadow-[0_28px_70px_rgba(79,70,229,0.08)] sm:p-12">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100 text-[var(--primary)] shadow-[0_18px_35px_rgba(79,70,229,0.14)]">
            <Compass className="h-10 w-10"/>
          </div>
          <p className="section-kicker mt-8">404</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-slate-600">
            {copy.description}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/" className="btn-outline">
              {copy.backHome}
            </Link>
            <Link to="/topup" className="btn-primary">
              {copy.topup}
              <ArrowRight className="h-4 w-4"/>
            </Link>
          </div>
        </div>
      </div>
    </>);
}
