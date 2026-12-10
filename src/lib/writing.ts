import { getLocalPosts } from "./posts";
import { getSubstackPosts } from "./substack";

/** One list of everything written, from this site and from Substack, newest first. */
export type WritingItem = {
  title: string;
  date: string;
  summary: string;
  href: string;
  source: "site" | "substack";
};

export async function getAllWriting(): Promise<WritingItem[]> {
  const [local, substack] = [getLocalPosts(), await getSubstackPosts()];
  return [
    ...local.map((p) => ({ title: p.title, date: p.date, summary: p.summary, href: `/writing/${p.slug}`, source: "site" as const })),
    ...substack.map((p) => ({ title: p.title, date: p.date, summary: p.summary, href: p.url, source: "substack" as const })),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}
