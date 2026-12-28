import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content/store";
import { siteUrl } from "@/lib/email/send";

/**
 * /sitemap.xml for search engines: the home page, every garment page that is
 * published and shown, and the privacy policy. Listening Rooms are private
 * (behind the entry word) and stay out. Follows the admin: a garment page
 * switched on there joins the list on the next content refresh.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = siteUrl();
  const { garments } = await getContent();
  return [
    { url: site, changeFrequency: "weekly", priority: 1 },
    ...garments
      .filter((g) => g.page && !g.hidden)
      .map((g) => ({ url: `${site}/collection/${g.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${site}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
