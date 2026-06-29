import { useEffect } from "react";
import {
  SITE_NAME,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  absoluteUrl,
} from "@/lib/seo";

interface SeoProps {
  title: string;
  description?: string;
  /** Route path for canonical + og:url, e.g. "/products". */
  path: string;
  image?: string;
  /** "website" for pages, "article" for blog posts. */
  type?: "website" | "article";
  /** Optional JSON-LD objects to inject (Organization, Product, Article…). */
  jsonLd?: object[];
  noindex?: boolean;
}

const upsertMeta = (attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const upsertLink = (rel: string, href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

/**
 * Per-route head manager for this client-rendered SPA. Sets title, description,
 * canonical, Open Graph / Twitter tags, and optional JSON-LD. Crawlers that
 * execute JS (Google, Bing) read the resulting tags.
 */
const Seo = ({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image = DEFAULT_OG_IMAGE,
  type = "website",
  jsonLd,
  noindex = false,
}: SeoProps) => {
  const url = absoluteUrl(path);
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;

  useEffect(() => {
    document.title = fullTitle;
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    upsertLink("canonical", url);

    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:image", image);
    upsertMeta("property", "og:site_name", SITE_NAME);

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", image);

    const tagId = "route-jsonld";
    document.getElementById(tagId)?.remove();
    if (jsonLd?.length) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = tagId;
      script.text = JSON.stringify(jsonLd.length === 1 ? jsonLd[0] : jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      document.getElementById(tagId)?.remove();
    };
  }, [fullTitle, description, url, image, type, noindex, jsonLd]);

  return null;
};

export default Seo;
