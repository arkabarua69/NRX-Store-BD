import { Gem, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { isAdminAuthenticated, setAdminAuthenticated } from "../lib/adminAuth";
const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || "diamondbd-admin";
export function AdminLoginPage() {
    const navigate = useNavigate();
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [shake, setShake] = useState(false);
    const adminText = {
        title: "DiamondBD",
        subtitle: "Admin Login",
        passwordLabel: "Password",
        passwordPlaceholder: "Enter admin password",
        loginButton: "Login to Dashboard",
        invalidPassword: "Invalid password",
    };
    if (isAdminAuthenticated()) {
        return <Navigate to="/admin/overview" replace/>;
    }
    function handleSubmit(event) {
        event.preventDefault();
        if (password === adminPassword) {
            setAdminAuthenticated(true);
            navigate("/admin/overview", { replace: true });
            return;
        }
        setError(adminText.invalidPassword);
        setShake(true);
        window.setTimeout(() => setShake(false), 450);
    }
    return (<div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--surface)] px-4 py-10">
      <div className="absolute inset-0" style={{
            background: "radial-gradient(circle at top left, rgba(79,70,229,0.16), transparent 32%), radial-gradient(circle at bottom right, rgba(56,189,248,0.12), transparent 30%)",
        }}/>
      <div className={`surface-card relative w-full max-w-md rounded-[32px] p-8 shadow-[0_24px_60px_var(--shadow-blue)] md:p-10 ${shake ? "animate-admin-shake" : ""}`}>
        <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-[24px] bg-[var(--primary-ghost)] text-[var(--primary)]">
          <Gem className="h-9 w-9"/>
        </div>
        <h1 className="mt-6 text-center text-3xl font-extrabold text-[var(--text-primary)]">
          {adminText.title}
        </h1>
        <p className="mt-2 text-center text-sm text-[var(--text-secondary)]">
          {adminText.subtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[var(--text-primary)]">
              {adminText.passwordLabel}
            </span>
            <div className="flex items-center gap-2">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-pale)] text-[var(--text-muted)]">
                <LockKeyhole className="h-5 w-5"/>
              </div>
              <input type="password" value={password} onChange={(event) => {
            setPassword(event.target.value);
            setError("");
        }} placeholder={adminText.passwordPlaceholder} className={`input-shell flex-1 ${error ? "border-indigo-400 focus:border-indigo-500 focus:ring-indigo-100" : ""}`}/>
            </div>
          </label>

          {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}

          <button type="submit" className="btn-primary w-full">
            {adminText.loginButton}
          </button>
        </form>
      </div>
    </div>);
}
