import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
const SITE_URL = "https://diamondbd.com";
const currentDir = path.dirname(fileURLToPath(import.meta.url));
async function fetchPublishedBlogEntries(env) {
    const supabaseUrl = env.VITE_SUPABASE_URL?.trim();
    const publishableKey = (env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || env.VITE_SUPABASE_ANON_KEY || "").trim();
    const supabaseEnabled = env.VITE_SUPABASE_ENABLED === "false" ? false : Boolean(supabaseUrl && publishableKey);
    if (!supabaseEnabled) {
        return [];
    }
    try {
        const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/blog_posts?select=slug,published_at,created_at&is_published=eq.true`, {
            headers: {
                apikey: publishableKey,
                Authorization: `Bearer ${publishableKey}`,
            },
        });
        if (!response.ok) {
            return [];
        }
        return (await response.json());
    }
    catch {
        return [];
    }
}
async function writeSeoAssets(env) {
    const publicDir = path.resolve(currentDir, "public");
    const staticRoutes = ["/", "/topup", "/track", "/blog"];
    const blogEntries = await fetchPublishedBlogEntries(env);
    const sitemapRoutes = [
        ...staticRoutes.map((route) => ({ loc: route, lastmod: new Date().toISOString() })),
        ...blogEntries.map((entry) => ({
            loc: `/blog/${entry.slug}`,
            lastmod: entry.published_at || entry.created_at,
        })),
    ];
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapRoutes
        .map((route) => `  <url>
    <loc>${SITE_URL}${route.loc === "/" ? "" : route.loc}</loc>
    <lastmod>${route.lastmod}</lastmod>
  </url>`)
        .join("\n")}
</urlset>
`;
    const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
    await fs.mkdir(publicDir, { recursive: true });
    await fs.writeFile(path.join(publicDir, "sitemap.xml"), sitemap, "utf8");
    await fs.writeFile(path.join(publicDir, "robots.txt"), robots, "utf8");
}
function seoAssetsPlugin(env) {
    let hasWritten = false;
    async function ensureAssets() {
        if (hasWritten) {
            return;
        }
        hasWritten = true;
        await writeSeoAssets(env);
    }
    return {
        name: "diamondbd-seo-assets",
        async configResolved() {
            hasWritten = false;
            await ensureAssets();
        },
        async buildStart() {
            hasWritten = false;
            await ensureAssets();
        },
    };
}
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const apiProxyTarget = env.VITE_API_PROXY_TARGET?.trim() || "http://localhost:3000";
    return {
        plugins: [
            react(),
            seoAssetsPlugin(env),
        ],
        server: {
            proxy: {
                "/api": {
                    target: apiProxyTarget,
                    changeOrigin: true,
                },
                "/rupantor-proxy": {
                    target: "https://payment.rupantorpay.com",
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/rupantor-proxy/, "/api"),
                    headers: {
                        "X-API-KEY": env.VITE_RUPANTOR_API_KEY || "",
                        "X-CLIENT": "nrxstore.top",
                    },
                },
            },
        },
    };
});
