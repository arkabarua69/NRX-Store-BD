import { MessageCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSettings } from "../../hooks/useSettings";
function getDhakaHour() {
    return Number(new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        hour12: false,
        timeZone: "Asia/Dhaka",
    }).format(new Date()));
}
function buildWhatsAppHref(number) {
    const digitsOnly = number.replace(/[^\d]/g, "");
    const message = encodeURIComponent("Hi! I need help with my order and top-up.");
    return `https://wa.me/${digitsOnly}?text=${message}`;
}
export function WhatsAppFloatingButton() {
    const { settings } = useSettings();
    const [dhakaHour, setDhakaHour] = useState(() => getDhakaHour());
    const whatsappNumber = settings.whatsapp_number || "+8809638089695";
    const href = useMemo(() => buildWhatsAppHref(whatsappNumber), [whatsappNumber]);
    const whatsappText = {
        tooltip: "Chat with us on WhatsApp",
        availability: dhakaHour >= 9 && dhakaHour < 22 ? "Support online" : "Leave a message",
    };
    useEffect(() => {
        const intervalId = window.setInterval(() => {
            setDhakaHour(getDhakaHour());
        }, 60_000);
        return () => {
            window.clearInterval(intervalId);
        };
    }, []);
    return (<div className="fixed bottom-5 right-4 z-40 sm:right-6">
      <div className="group relative">
        <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#86efac] opacity-70 animate-whatsapp-ring"/>
        <a href={href} target="_blank" rel="noreferrer" aria-label={whatsappText.tooltip} className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_18px_40px_rgba(37,211,102,0.36)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_46px_rgba(37,211,102,0.42)]">
          <MessageCircle className="h-6 w-6"/>
        </a>
        <div className="pointer-events-none absolute right-16 top-1/2 hidden min-w-[180px] -translate-y-1/2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs opacity-0 shadow-[0_18px_40px_rgba(15,23,42,0.12)] transition duration-200 group-hover:opacity-100 md:block">
          <p className="font-semibold text-slate-900">{whatsappText.tooltip}</p>
          <p className="mt-1 text-slate-500">{whatsappText.availability}</p>
        </div>
      </div>
    </div>);
}
