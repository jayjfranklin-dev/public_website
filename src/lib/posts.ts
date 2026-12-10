import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

/** A post written directly on this site, as a Markdown file in /content/posts. */
export type LocalPost = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  draft: boolean;
};

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

function readAll(): (LocalPost & { content: string })[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
      const { data, content } = matter(raw);
      return {
        slug: file.replace(/\.md$/, ""),
        title: String(data.title ?? file),
        date: data.date ? new Date(data.date).toISOString() : new Date(0).toISOString(),
        summary: String(data.summary ?? ""),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        draft: Boolean(data.draft),
        content,
      };
    })
    .filter((p) => !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getLocalPosts(): LocalPost[] {
  return readAll().map((p) => ({ slug: p.slug, title: p.title, date: p.date, summary: p.summary, tags: p.tags, draft: p.draft }));
}

export async function getLocalPost(slug: string) {
  const post = readAll().find((p) => p.slug === slug);
  if (!post) return null;
  const html = await marked.parse(post.content);
  return { ...post, html };
}
