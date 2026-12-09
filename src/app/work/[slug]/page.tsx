import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { Reveal } from "@/components/Reveal";
import { LinkedInShare } from "@/components/LinkedInShare";
import { ArrowIcon } from "@/components/Icons";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return profile.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = profile.projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const index = profile.projects.findIndex((x) => x.slug === slug);
  if (index === -1) notFound();
  const p = profile.projects[index];
  const next = profile.projects[(index + 1) % profile.projects.length];

  return (
    <article className="relative overflow-hidden pt-36 pb-24">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-violet/20 blur-[120px]" />

      <div className="relative mx-auto max-w-3xl px-6">
        <Link href="/#work" className="text-sm text-zinc-500 hover:text-white">← All work</Link>
        <Reveal>
          <p className="mt-10 font-mono text-xs uppercase tracking-[0.25em] text-cyan">
            {p.category} · {p.year}
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-6xl">{p.title}</h1>
          <p className="mt-3 text-lg text-zinc-500">{p.org}</p>
          <p className="mt-8 text-xl leading-relaxed text-zinc-300">{p.summary}</p>
        </Reveal>

        <Reveal className="card mt-12 grid gap-6 p-8 sm:grid-cols-[auto_1fr]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Role</p>
            <p className="mt-2 text-white">{p.role}</p>
          </div>
          <div className="sm:border-l sm:border-line sm:pl-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Impact</p>
            <ul className="mt-2 space-y-2">
              {p.impact.map((i) => (
                <li key={i} className="flex gap-3 text-zinc-300">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-cyan" />
                  {i}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <div className="mt-16 space-y-14">
          {p.story.map((s) => (
            <Reveal key={s.heading}>
              <h2 className="text-2xl font-semibold text-white">{s.heading}</h2>
              {s.body.map((para) => (
                <p key={para.slice(0, 24)} className="mt-4 text-lg leading-relaxed text-zinc-400">{para}</p>
              ))}
            </Reveal>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap gap-2">
          {p.tags.map((t) => (
            <span key={t} className="rounded-full border border-line px-3 py-1 text-sm text-zinc-400">{t}</span>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-violet/50 px-4 py-2 text-sm text-white hover:bg-violet/15">
              {l.label} <ArrowIcon />
            </a>
          ))}
          <LinkedInShare url={`${site.url}/work/${p.slug}`} />
        </div>

        <Link href={`/work/${next.slug}`} className="card group mt-20 flex items-center justify-between p-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Next case study</p>
            <p className="mt-2 text-xl font-semibold text-white">{next.title}</p>
          </div>
          <ArrowIcon className="h-6 w-6 text-violet transition group-hover:translate-x-1 group-hover:text-white" />
        </Link>
      </div>
    </article>
  );
}
