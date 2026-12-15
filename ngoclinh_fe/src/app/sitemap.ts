import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Only the public homepage belongs in the sitemap. Other pages inherit noindex.
  return siteUrl
    ? [{ url: siteUrl.href, changeFrequency: "monthly", priority: 1 }]
    : [];
}
