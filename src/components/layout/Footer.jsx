import { Gem, Mail, MessageCircle } from "lucide-react";
import { useMemo } from "react";
import { FaFacebookF, FaInstagram, FaTelegramPlane, FaYoutube } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useSettings } from "../../hooks/useSettings";
export function Footer() {
    const { settings } = useSettings();
    const siteName = settings.site_name || "NRX Store";
    const siteTagline = settings.site_tagline || "Game Top-up & Premium Apps";
    const contactEmail = settings.contact_email || "support@nrxstore.com";
    const whatsappNumber = settings.whatsapp_number || "+8809638089695";
    const links = useMemo(() => ({
        quickLinks: [
            { label: "Home", href: "/" },
            { label: "Top Up", href: "/topup" },
            { label: "Track Order", href: "/track" },
            { label: "Blog", href: "/blog" },
        ],
        support: [
            { label: "Contact Us", href: `mailto:${contactEmail}` },
            { label: "WhatsApp Support", href: `https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}` },
            { label: "Privacy Policy", href: "/#footer-privacy" },
            { label: "Terms of Service", href: "/#footer-terms" },
        ],
        socials: [
            { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
            { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
            { label: "Telegram", href: "https://t.me", icon: FaTelegramPlane },
            { label: "YouTube", href: "https://youtube.com", icon: FaYoutube },
        ],
    }), [contactEmail, whatsappNumber]);
    return (<footer className="border-t border-slate-200 bg-white text-slate-900">
      <div className="section-shell py-6 sm:py-7">
        <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr] xl:grid-cols-[1.2fr_0.8fr_0.8fr] xl:items-start">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
                <Gem className="h-5 w-5"/>
              </div>
              <div>
                <p className="text-base font-bold tracking-tight text-slate-950">{siteName}</p>
                <p className="text-xs text-slate-500">{siteTagline}</p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-6 text-slate-600">
              Fast credits, premium app access, and support-focused checkout in one clean storefront.
            </p>
            <div className="flex items-center gap-2">
              <a href={`mailto:${contactEmail}`} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-[var(--primary)]" aria-label="Email support">
                <Mail className="h-4 w-4"/>
              </a>
              <a href={`https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-[var(--primary)]" aria-label="WhatsApp support">
                <MessageCircle className="h-4 w-4"/>
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Quick Links</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {links.quickLinks.map((item) => (<li key={item.label}>
                  <Link to={item.href} className="transition hover:text-[var(--primary)]">
                    {item.label}
                  </Link>
                </li>))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Support</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {links.support.map((item) => (<li key={item.label}>
                  {item.href.startsWith("/") ? (<Link to={item.href} className="transition hover:text-[var(--primary)]">
                      {item.label}
                    </Link>) : (<a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel={item.href.startsWith("http") ? "noreferrer" : undefined} className="transition hover:text-[var(--primary)]">
                      {item.label}
                    </a>)}
                </li>))}
            </ul>
            <div className="mt-4">
              <h3 className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Social</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {links.socials.map((item) => {
            const Icon = item.icon;
            return (<a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 transition hover:border-slate-300 hover:text-[var(--primary)]">
                      <Icon className="h-4 w-4"/>
                      {item.label}
                    </a>);
        })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-3 text-sm text-slate-500">
              <Link to="/track" className="transition hover:text-[var(--primary)]">
                Track Order
              </Link>
              <a href="/#footer-privacy" className="transition hover:text-[var(--primary)]">
                Privacy
              </a>
              <a href="/#footer-terms" className="transition hover:text-[var(--primary)]">
                Terms
              </a>
            </div>
            <p className="text-sm text-slate-500">© 2026 {siteName}. All rights reserved.</p>
          </div>

          <div className="mt-2 grid gap-2 border-t border-slate-100 pt-2 text-sm text-slate-500 sm:grid-cols-2">
            <p id="footer-terms">Terms: Orders are confirmed after payment verification and service availability checks.</p>
            <p id="footer-privacy">Privacy: Customer information is only used for fulfillment, support, and order tracking.</p>
          </div>
        </div>
      </div>
    </footer>);
}
