import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { queryClient } from "./lib/queryClient";
import "./index.css";
async function cleanupDevServiceWorkers() {
    if (!("serviceWorker" in navigator)) {
        return;
    }
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
    if (!("caches" in window)) {
        return;
    }
    const cacheKeys = await window.caches.keys();
    await Promise.all(cacheKeys
        .filter((key) => key.includes("workbox") || key.includes("pages-cache") || key.includes("diamondbd"))
        .map((key) => window.caches.delete(key)));
}
if (!import.meta.env.PROD) {
    void cleanupDevServiceWorkers();
}
createRoot(document.getElementById("root")).render(<StrictMode>
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  </StrictMode>);
