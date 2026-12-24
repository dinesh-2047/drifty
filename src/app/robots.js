import { getAppUrl } from "@/config/env";

export default function robots() {
  const base = getAppUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/account", "/account/*", "/checkout", "/api/*"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}

