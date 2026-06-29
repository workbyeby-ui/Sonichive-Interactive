// Central site metadata. Update SITE_URL if the production domain differs.
export const SITE_URL = "https://sonichiveinteractive.com";
export const SITE_NAME = "SonicHive Interactive";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo-sonichive.png`;
export const DEFAULT_DESCRIPTION =
  "SonicHive Smart Interactive Board - 4K touchscreen displays with AI-powered tools for education, business, and creative collaboration.";

export const absoluteUrl = (path = "/") =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/** Organization schema — emit once, on the homepage. */
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: DEFAULT_OG_IMAGE,
  email: "info@sonichiveinteractive.com",
  telephone: "+971525162572",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Block B, Office B39-120, Sharjah Research, Technology and Innovation Park (SRTI Park)",
    addressLocality: "Sharjah",
    addressCountry: "AE",
  },
  sameAs: [
    "https://www.instagram.com/sonichiveinteractive/",
    "https://www.facebook.com/profile.php?id=61581750567015",
    "https://www.linkedin.com/company/sonichive-interactive/",
    "https://www.youtube.com/@Sonichive-interactive",
    "https://www.tiktok.com/@sonichiveinteractive",
  ],
};

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});
