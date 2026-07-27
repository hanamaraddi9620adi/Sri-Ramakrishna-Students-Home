import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/life", "/admissions", "/donate", "/gallery", "/news", "/contact"];
  return pages.map((path) => ({
    url: `${site.url}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/news" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
