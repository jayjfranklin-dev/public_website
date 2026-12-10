import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getLocalPost, getLocalPosts } from "@/lib/posts";
import { formatDate } from "@/lib/writing";
import { site } from "@/content/site";
import { LinkedInShare } from "@/components/LinkedInShare";
import { SubstackSubscribe } from "@/components/SubstackSubscribe";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getLocalPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getLocalPost((await params).slug);
  return post ? { title: post.title, description: post.summary, openGraph: { type: "article", title: post.title, description: post.summary } } : {};
}

export default async function Post({ params }: Props) {
  const { slug } = await params;
  const post = await getLocalPost(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-2xl px-6 pt-36 pb-24">
      <Link href="/writing" className="text-sm text-zinc-500 hover:text-white">← All writing</Link>
      <time dateTime={post.date} className="mt-10 block font-mono text-xs uppercase tracking-[0.2em] text-cyan">
        {formatDate(post.date)}
      </time>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">{post.title}</h1>
      {post.summary && <p className="mt-4 text-xl text-zinc-400">{post.summary}</p>}
      <div
        className="prose prose-invert prose-lg mt-12 max-w-none prose-a:text-violet prose-headings:tracking-tight"
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
      <div className="mt-12 border-t border-line pt-8">
        <LinkedInShare url={`${site.url}/writing/${post.slug}`} />
      </div>
      <div className="mt-12">
        <SubstackSubscribe />
      </div>
    </article>
  );
}
