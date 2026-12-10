"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { profile } from "@/content/profile";
import { Reveal } from "./Reveal";

/** Career timeline whose glowing line fills in as you scroll. */
export function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative ml-3 space-y-14 border-l border-line pl-10">
      <motion.span
        aria-hidden
        style={{ scaleY }}
        className="absolute -left-px top-0 h-full w-px origin-top bg-gradient-to-b from-violet via-violet to-cyan"
      />
      {profile.experience.map((job, i) => (
        <li key={`${job.org}-${i}`} className="relative">
          <span className="absolute -left-[46px] top-1.5 grid h-3 w-3 place-items-center rounded-full bg-ink ring-2 ring-violet" />
          <Reveal delay={0.05}>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
              {job.start} — {job.end}
            </p>
            <h3 className="mt-2 text-xl font-semibold text-white">{job.role}</h3>
            <p className="text-violet">{job.org}</p>
            <p className="mt-3 max-w-2xl leading-relaxed text-zinc-400">{job.summary}</p>
            {job.highlights.length > 0 && (
              <ul className="mt-4 space-y-2">
                {job.highlights.map((h) => (
                  <li key={h} className="flex gap-3 text-[15px] text-zinc-300">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
