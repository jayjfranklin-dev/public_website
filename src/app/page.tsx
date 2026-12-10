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

export const revalidate = 3600;

export default async function Home() {
  const writing = (await getAllWriting()).slice(0, 3);

  return (
    <>
      <Hero />

      <section id="about" className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="About" title="Infrastructure for discovery." />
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
          eyebrow="Selected work"
          title="Programs I've led"
          intro="A few of the platforms and programs I'm proudest of. Each one has a short case study."
        />
        <ProjectGrid />
      </section>

      <section id="skills" className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading eyebrow="Capabilities" title="What I bring" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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

      <section id="contact" className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Contact" title="Let's talk." intro="For speaking, collaboration, or a good conversation about research computing, HPC, and operational AI." />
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
