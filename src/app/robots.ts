import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/email/send";

/**
 * /robots.txt: everything public may be crawled except the admin, the
 * site's own endpoints and payment links. Listening Rooms are not listed
 * here on purpose: their pages say "noindex" themselves, and a crawler has
 * to be allowed in to read that.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/pay/", "/audio/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
