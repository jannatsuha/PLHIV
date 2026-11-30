import type { MetadataRoute } from "next";
import { fetchApiServer, type PublicEntry, SITE_URL } from "@/lib/portal-data";

export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "",
  "/plhiv",
  "/news",
  "/about",
  "/knowledge",
  "/services",
  "/support",
  "/rights",
  "/opportunities",
  "/faq",
  "/contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const urls: MetadataRoute.Sitemap = [];

  for (const p of STATIC_PATHS) {
    urls.push({
      url: `${SITE_URL}${p || "/"}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: p === "" ? 1.0 : 0.8,
    });
    urls.push({
      url: `${SITE_URL}${p ? `/bn${p}` : "/bn"}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: p === "" ? 0.9 : 0.8,
    });
  }

  const entries = await fetchApiServer<PublicEntry[]>("/library");
  if (Array.isArray(entries)) {
    for (const e of entries) {
      if (!["RESOURCE", "ARTICLE", "FAQ", "RIGHTS", "NEWS"].includes(e.kind)) continue;
      const slug = e.slug || e.id;
      const section = e.kind === "NEWS" ? "news" : "knowledge";
      const updated = e.updatedAt ? new Date(e.updatedAt) : now;
      urls.push({
        url: `${SITE_URL}/${section}/${slug}`,
        lastModified: updated,
        changeFrequency: "monthly",
        priority: 0.7,
      });
      urls.push({
        url: `${SITE_URL}/bn/${section}/${slug}`,
        lastModified: updated,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return urls;
}
