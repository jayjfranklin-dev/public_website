import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { getLocalPosts } from "@/lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/personal", "/writing"].map((p) => ({ url: `${site.url}${p}` }));
  const work = profile.projects.map((p) => ({ url: `${site.url}/work/${p.slug}` }));
  const posts = getLocalPosts().map((p) => ({ url: `${site.url}/writing/${p.slug}`, lastModified: p.date }));
  return [...pages, ...work, ...posts];
}
