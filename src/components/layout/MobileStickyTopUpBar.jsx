import { Gem } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
const hiddenPrefixes = ["/topup", "/admin", "/payment/"];
export function MobileStickyTopUpBar() {
    const location = useLocation();
    const [visible, setVisible] = useState(false);
    const buttonText = "Top Up Now";
    useEffect(() => {
        function handleScroll() {
            setVisible(window.scrollY > 300);
        }
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);
    if (hiddenPrefixes.some((prefix) => location.pathname.startsWith(prefix))) {
        return null;
    }
    return (<div className={`fixed inset-x-0 bottom-0 z-40 border-t border-indigo-100 bg-white/95 px-4 py-3 backdrop-blur md:hidden ${visible ? "translate-y-0" : "translate-y-full"} transition-transform duration-300`} style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
      <div className="section-shell px-0">
        <Link to="/topup" className="btn-primary w-full justify-center">
          <Gem className="h-4 w-4"/>
          {"\uD83D\uDC8E"} {buttonText}
        </Link>
      </div>
    </div>);
}
