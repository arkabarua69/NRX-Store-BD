import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-markdown-preview/markdown.css";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EmptyState } from "../components/common/EmptyState";
import { LoadingSkeleton } from "../components/common/LoadingSkeleton";
import { PageHeader } from "../components/common/PageHeader";
import { Seo } from "../components/common/Seo";
import { useSettings } from "../hooks/useSettings";
import { formatDateTime } from "../lib/format";
import { buildCanonicalUrl, DEFAULT_OG_IMAGE } from "../lib/seo";
import { hasSupabaseEnv, supabase } from "../lib/supabase";
export function BlogPostPage() {
    const { slug } = useParams();
    const { settings } = useSettings();
    const siteName = settings.site_name || "NRX Store";
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(hasSupabaseEnv);
    useEffect(() => {
        if (!hasSupabaseEnv || !slug) {
            return;
        }
        const blogSlug = slug;
        async function fetchPost() {
            const { data } = await supabase
                .from("blog_posts")
                .select("*")
                .eq("slug", blogSlug)
                .eq("is_published", true)
                .maybeSingle();
            setPost(data || null);
            setLoading(false);
        }
        void fetchPost();
        const channel = supabase
            .channel(`blog-post-${blogSlug}`)
            .on("postgres_changes", { event: "*", schema: "public", table: "blog_posts" }, () => {
            void fetchPost();
        })
            .subscribe();
        return () => {
            void supabase.removeChannel(channel);
        };
    }, [slug]);
    if (loading) {
        return (<section className="section-shell py-10">
        <LoadingSkeleton type="card"/>
      </section>);
    }
    if (!post) {
        return (<>
        <Seo title={`Article Not Found - ${siteName}`} description="The requested blog article could not be found." canonicalPath={slug ? `/blog/${slug}` : "/blog"} image={DEFAULT_OG_IMAGE}/>
        <section className="section-shell py-10">
          <EmptyState icon={ArrowLeft} title="Article not found" message="This post is unavailable right now." action={<Link to="/blog" className="btn-primary">
                {"Back to Blog"}
              </Link>}/>
        </section>
      </>);
    }
    return (<div className="pb-16">
      <Seo title={`${post.title} - ${siteName} Blog`} description={post.excerpt || "Read the latest update from the blog."} canonicalPath={`/blog/${post.slug}`} image={post.cover_image || DEFAULT_OG_IMAGE} type="article" jsonLd={{
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt || "Read the latest blog update.",
            image: post.cover_image || DEFAULT_OG_IMAGE,
            url: buildCanonicalUrl(`/blog/${post.slug}`),
            datePublished: post.published_at || post.created_at,
            author: {
                "@type": "Organization",
                name: siteName,
            },
            publisher: {
                "@type": "Organization",
                name: siteName,
            },
        }}/>
      <PageHeader title={post.title} subtitle={post.excerpt || "Read the latest update."} breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blog" },
            { label: post.title },
        ]}/>

      <section className="section-shell py-8 sm:py-10">
        <div className="mx-auto max-w-4xl">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)]">
            <ArrowLeft className="h-4 w-4"/>
            {"Back to Blog"}
          </Link>

          <div className="mt-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)] sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
              <CalendarDays className="h-4 w-4"/>
              {formatDateTime(post.published_at || post.created_at)}
            </div>

            {post.cover_image ? (<img src={post.cover_image} alt={post.title} className="mt-6 h-72 w-full rounded-[24px] object-cover" loading="lazy" decoding="async" width={1200} height={576}/>) : null}

            <article className="mt-8 rounded-[24px] bg-slate-50/70 p-5 sm:p-6" data-color-mode="light">
              <div className="wmde-markdown-var">
                <MDEditor.Markdown source={post.content || ""}/>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>);
}
