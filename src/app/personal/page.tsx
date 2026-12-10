import type { Metadata } from "next";
import Link from "next/link";
import { getRepos } from "@/lib/github";
import { getAllWriting, formatDate } from "@/lib/writing";
import { site } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { WritingList } from "@/components/WritingList";
import { SubstackSubscribe } from "@/components/SubstackSubscribe";
import { GitHubIcon, LinkedInIcon, ArrowIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Personal",
  description: "Side projects, code, and writing.",
};

export const revalidate = 3600;

export default async function Personal() {
  const [repos, writing] = await Promise.all([getRepos(), getAllWriting()]);

  return (
    <div className="relative overflow-hidden pt-36 pb-12">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -top-32 right-0 h-[28rem] w-[28rem] rounded-full bg-cyan/15 blur-[120px]" />

      <section className="relative mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan">Off the clock</p>
          <h1 className="mt-4 max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Things I build and write <span className="text-gradient">for myself.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-zinc-400">
            Code experiments, side projects, and notes. Less polish, more curiosity.
          </p>
        </Reveal>
      </section>

      <section className="relative mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Code" title="From GitHub" intro="Public repositories, pulled live and refreshed every hour." />
          {site.githubUser && (
            <a href={`https://github.com/${site.githubUser}`} target="_blank" rel="noopener noreferrer" className="mb-12 inline-flex items-center gap-2 text-sm text-violet hover:text-white">
              <GitHubIcon className="h-4 w-4" /> @{site.githubUser}
            </a>
          )}
        </div>
        {repos.length === 0 ? (
          <div className="card p-8 text-zinc-400">
            Public repositories will show up here automatically as they&apos;re published.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {repos.map((r, i) => (
              <Reveal key={r.name} delay={Math.min(i, 6) * 0.05}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="card group flex h-full flex-col p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-white">{r.name}</h3>
                    <ArrowIcon className="h-4 w-4 text-zinc-600 transition group-hover:text-white" />
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">{r.description ?? "No description yet."}</p>
                  <div className="mt-5 flex items-center gap-4 text-xs text-zinc-500">
                    {r.language && (
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-gradient-to-r from-violet to-cyan" />
                        {r.language}
                      </span>
                    )}
                    {r.stars > 0 && <span>★ {r.stars}</span>}
                    <span>Updated {formatDate(r.updated)}</span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="relative mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow="Writing" title="Latest posts" />
              <Link href="/writing" className="mb-12 text-sm text-violet hover:text-white">All writing →</Link>
            </div>
            <WritingList items={writing.slice(0, 5)} />
          </div>
          <div className="space-y-6 lg:pt-24">
            <SubstackSubscribe />
            {site.linkedinUrl && (
              <a href={site.linkedinUrl} target="_blank" rel="noopener noreferrer" className="card group flex items-center gap-4 p-6">
                <LinkedInIcon className="h-8 w-8 text-[#0a66c2]" />
                <div className="flex-1">
                  <p className="font-semibold text-white">Follow on LinkedIn</p>
                  <p className="text-sm text-zinc-400">Updates and shorter posts</p>
                </div>
                <ArrowIcon className="text-zinc-600 group-hover:text-white" />
              </a>
            )}
          </div>
        </div>
      </section>

      {site.linkedinEmbeds.length > 0 && (
        <section className="relative mx-auto max-w-6xl px-6 py-24">
          <SectionHeading eyebrow="LinkedIn" title="Featured posts" />
          <div className="grid gap-6 md:grid-cols-2">
            {site.linkedinEmbeds.map((src) => (
              <iframe key={src} src={src} title="LinkedIn post" loading="lazy" className="h-[560px] w-full rounded-2xl border border-line bg-white" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
