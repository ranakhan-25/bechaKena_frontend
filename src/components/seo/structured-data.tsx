import { absoluteUrl } from "@/lib/config/seo";
import { siteConfig } from "@/lib/config/site";
import { routes } from "@/lib/constants/routes";

/**
 * JSON-LD structured data (SEO, 2026-12-13): Organization + WebSite
 * with a SearchAction pointing at the real /search page, so search
 * engines can show the site name and a sitelinks search box.
 * Honest data only — no fake ratings, reviews or contact details;
 * add those here only when real values exist (admin CMS later).
 */
export function StructuredData() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${absoluteUrl(routes.home)}#organization`,
        name: siteConfig.name,
        url: absoluteUrl(routes.home),
        logo: absoluteUrl("/icon.svg"),
        description: siteConfig.description,
      },
      {
        "@type": "WebSite",
        "@id": `${absoluteUrl(routes.home)}#website`,
        name: siteConfig.name,
        url: absoluteUrl(routes.home),
        inLanguage: "bn-BD",
        publisher: { "@id": `${absoluteUrl(routes.home)}#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${absoluteUrl(routes.search)}?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // Static, config-built JSON — no user input reaches this string.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
