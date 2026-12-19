import Link from "next/link";
import { Hero } from "@/components/Hero";
import { SectionHeading } from "@/components/SectionHeading";
import { ProjectGrid } from "@/components/ProjectGrid";
import { Timeline } from "@/components/Timeline";
import { Reveal } from "@/components/Reveal";
import { ContactForm } from "@/components/ContactForm";
import { WritingList } from "@/components/WritingList";
import { SocialLinks } from "@/components/SocialLinks";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { getAllWriting } from "@/lib/writing";
import { RetroIntro, introGateScript } from "@/components/retro/RetroIntro";

export const revalidate = 3600;

export default async function Home() {
  const writing = (await getAllWriting()).slice(0, 3);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introGateScript }} />
      <RetroIntro />
      <Hero />

      <section id="about" className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="About" title="AI that starts at the infrastructure." />
          <Reveal className="space-y-6 text-lg leading-relaxed text-zinc-300">
            {profile.about.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </Reveal>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {profile.principles.map((pr, i) => (
            <Reveal key={pr.title} delay={i * 0.06} className="card p-6">
              <span className="font-mono text-xs text-cyan">0{i + 1}</span>
              <h3 className="mt-3 font-semibold text-white">{pr.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{pr.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="experience" className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading eyebrow="Experience" title="Career" intro="The roles behind the work." />
            <p className="text-sm text-zinc-500">{profile.education}</p>
            {site.resumePath && (
              <a href={site.resumePath} className="mt-4 inline-block text-sm text-violet hover:text-white">
                Full resume (PDF) →
              </a>
            )}
          </div>
          <Timeline />
        </div>
      </section>

      <section id="work" className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          eyebrow="Case studies"
          title="Selected work"
          intro="A few of the platforms and programs I'm proudest of. Each one has a short case study."
        />
        <Reveal className="-mt-4 mb-12 flex max-w-3xl gap-4 rounded-2xl border border-line bg-white/[0.02] p-6">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="mt-0.5 h-5 w-5 shrink-0 text-violet" aria-hidden>
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" />
          </svg>
          <p className="text-[15px] leading-relaxed text-zinc-400">{profile.workNote}</p>
        </Reveal>
        <ProjectGrid />
      </section>

      <section id="skills" className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading eyebrow="Capabilities" title="What I bring" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {profile.skills.map((g, i) => (
            <Reveal key={g.group} delay={i * 0.08} className="card p-7">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">{g.group}</h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li key={s} className="rounded-full border border-line bg-white/[0.03] px-3 py-1.5 text-sm text-zinc-300">
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="conferences" className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading eyebrow="Conferences" title="In the room" intro="Industry gatherings where I compare notes with peers on where infrastructure, cloud, and AI are heading." />
        <div className="grid gap-6 md:grid-cols-3">
          {profile.conferences.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.08} className="card flex h-full flex-col p-7">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
                <span className="text-cyan">{c.date}</span>
                <span className="text-zinc-500">{c.location}</span>
              </div>
              <h3 className="mt-5 text-xl font-semibold text-white">{c.name}</h3>
              <p className="mt-1 text-sm text-violet">{c.host}</p>
              <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">{c.focus}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="writing" className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Writing" title="Recent thinking" />
          <Link href="/writing" className="mb-12 text-sm text-violet hover:text-white">
            All writing →
          </Link>
        </div>
        <WritingList items={writing} />
      </section>

      {profile.openTo.show && (
        <section id="looking" className="mx-auto max-w-6xl px-6 py-24">
          <Reveal className="card relative overflow-hidden p-10 sm:p-14">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-violet/25 blur-[100px]" />
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan">Open to</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{profile.openTo.heading}</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-zinc-400">{profile.openTo.intro}</p>
            <ul className="mt-8 space-y-4">
              {profile.openTo.items.map((it) => (
                <li key={it} className="flex gap-4 text-lg text-zinc-300">
                  <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-violet to-cyan" />
                  {it}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-zinc-500">{profile.openTo.note}</p>
            <a href="#contact" className="mt-8 inline-block rounded-full bg-gradient-to-r from-violet to-cyan px-6 py-3 text-sm font-semibold text-ink transition hover:brightness-110">
              Start a conversation
            </a>
          </Reveal>
        </section>
      )}

      <section id="contact" className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Contact" title="Let's talk." intro="For AI leadership roles, speaking, or a good conversation about AI platforms, HPC, and research infrastructure." />
            <Reveal>
              {site.email && (
                <a href={`mailto:${site.email}`} className="text-lg text-white hover:text-violet">
                  {site.email}
                </a>
              )}
              <SocialLinks className="mt-6" />
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
