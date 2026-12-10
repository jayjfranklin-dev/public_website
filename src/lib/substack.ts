import { XMLParser } from "fast-xml-parser";
import { site } from "@/content/site";

export type SubstackPost = {
  title: string;
  url: string;
  date: string;
  summary: string;
  image?: string;
};

/**
 * Reads the public RSS feed every Substack publication exposes at /feed.
 * Results are cached and refreshed at most once an hour.
 */
export async function getSubstackPosts(limit = 20): Promise<SubstackPost[]> {
  if (!site.substackUrl) return [];
  const feedUrl = `${site.substackUrl.replace(/\/$/, "")}/feed`;
  try {
    const res = await fetch(feedUrl, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const xml = await res.text();
    const parsed = new XMLParser({ ignoreAttributes: false }).parse(xml);
    const items = parsed?.rss?.channel?.item ?? [];
    const list = Array.isArray(items) ? items : [items];
    return list.slice(0, limit).map((item: Record<string, unknown>) => {
      const enclosure = item.enclosure as Record<string, string> | undefined;
      return {
        title: String(item.title ?? "Untitled"),
        url: String(item.link ?? site.substackUrl),
        date: item.pubDate ? new Date(String(item.pubDate)).toISOString() : new Date(0).toISOString(),
        summary: String(item.description ?? "").replace(/<[^>]+>/g, "").slice(0, 240),
        image: enclosure?.["@_url"],
      };
    });
  } catch {
    return [];
  }
}
