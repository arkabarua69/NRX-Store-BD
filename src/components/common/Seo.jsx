import { Helmet } from "react-helmet-async";
import { buildCanonicalUrl, DEFAULT_OG_IMAGE } from "../../lib/seo";
export function Seo({ title, description, keywords, image = DEFAULT_OG_IMAGE, type = "website", canonicalPath = "/", jsonLd, }) {
    const canonical = buildCanonicalUrl(canonicalPath);
    return (<Helmet>
      <title>{title}</title>
      <meta name="description" content={description}/>
      {keywords ? <meta name="keywords" content={keywords}/> : null}
      <link rel="canonical" href={canonical}/>
      <meta property="og:title" content={title}/>
      <meta property="og:description" content={description}/>
      <meta property="og:type" content={type}/>
      <meta property="og:url" content={canonical}/>
      <meta property="og:image" content={image}/>
      <meta name="twitter:card" content="summary_large_image"/>
      <meta name="twitter:title" content={title}/>
      <meta name="twitter:description" content={description}/>
      <meta name="twitter:image" content={image}/>
      {jsonLd ? (<script type="application/ld+json">{JSON.stringify(jsonLd)}</script>) : null}
    </Helmet>);
}
