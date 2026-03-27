import { ArrowRight, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/common/EmptyState";
import { LoadingSkeleton } from "../components/common/LoadingSkeleton";
import { PageHeader } from "../components/common/PageHeader";
import { Seo } from "../components/common/Seo";
import { useSettings } from "../hooks/useSettings";
import { formatDateTime } from "../lib/format";
import { DEFAULT_OG_IMAGE } from "../lib/seo";
import { hasSupabaseEnv, supabase } from "../lib/supabase";
export function BlogPage() {
    const { settings } = useSettings();
    const siteName = settings.site_name || "NRX Store";
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(hasSupabaseEnv);
    const copy = {
        pageTitle: `${siteName} Blog`,
        pageSubtitle: "Game top-up guides, payment tips, and campaign updates in one place.",
        home: "Home",
        blog: "Blog",
        readArticle: "Read Article",
        noPostsTitle: "No posts published yet",
        noPostsMessage: "New updates will appear here when published.",
        backHome: "Back Home",
    };
    useEffect(() => {
        if (!hasSupabaseEnv) {
            return;
        }
        async function fetchPosts() {
            const { data } = await supabase
                .from("blog_posts")
                .select("*")
                .eq("is_published", true)
                .order("published_at", { ascending: false });
            setPosts(data || []);
            setLoading(false);
        }
        void fetchPosts();
        const channel = supabase
            .channel("blog-posts-realtime")
            .on("postgres_changes", { event: "*", schema: "public", table: "blog_posts" }, () => {
            void fetchPosts();
        })
            .subscribe();
        return () => {
            void supabase.removeChannel(channel);
        };
    }, []);
    return (<div className="pb-12">
      <Seo title={`${copy.pageTitle} - ${siteName}`} description={copy.pageSubtitle} canonicalPath="/blog" image={DEFAULT_OG_IMAGE}/>
      <PageHeader title={copy.pageTitle} subtitle={copy.pageSubtitle} breadcrumb={[
            { label: copy.home, href: "/" },
            { label: copy.blog },
        ]}/>

      <section className="section-shell py-8 sm:py-10">
        {loading ? (<LoadingSkeleton type="card" count={3} className="lg:grid-cols-3"/>) : posts.length ? (<div className="grid gap-6 lg:grid-cols-3">
            {posts.map((post) => (<article key={post.id} className="surface-card overflow-hidden border border-slate-200 bg-white">
                {post.cover_image ? (<img src={post.cover_image} alt={post.title} className="h-56 w-full object-cover" loading="lazy" decoding="async" width={640} height={320}/>) : (<div className="h-56 bg-[linear-gradient(135deg,#eef2ff,#c7d2fe)]"/>)}

                <div className="p-6">
                  <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                    <Clock3 className="h-4 w-4"/>
                    {formatDateTime(post.published_at || post.created_at)}
                  </div>
                  <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-950">
                    {post.title}
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {post.excerpt || "Open the full article to read more."}
                  </p>
                  <Link to={`/blog/${post.slug}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] transition hover:gap-3">
                    {copy.readArticle}
                    <ArrowRight className="h-4 w-4"/>
                  </Link>
                </div>
              </article>))}
          </div>) : (<EmptyState icon={Clock3} title={copy.noPostsTitle} message={copy.noPostsMessage} action={<Link to="/" className="btn-outline">
                {copy.backHome}
              </Link>}/>)}
      </section>
    </div>);
}
