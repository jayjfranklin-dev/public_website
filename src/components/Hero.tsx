"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { SocialLinks } from "./SocialLinks";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] as const } },
};

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden pt-36 pb-24 sm:pt-44 sm:pb-32">
      {/* Background: grid plus two slow-drifting glows. */}
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-[70%] rounded-full bg-violet/30 blur-[120px]"
        animate={reduce ? undefined : { x: [0, 60, 0], y: [0, 40, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-20 left-1/2 h-[28rem] w-[28rem] translate-x-[10%] rounded-full bg-cyan/20 blur-[120px]"
        animate={reduce ? undefined : { x: [0, -50, 0], y: [0, 60, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        variants={container}
        initial={reduce ? false : "hidden"}
        animate="show"
        className="relative mx-auto max-w-6xl px-6"
      >
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_18rem]">
        <div>
        <motion.div variants={item} className="mb-8 lg:hidden">
          <Portrait size="small" />
        </motion.div>
        <motion.div variants={item} className="inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-4 py-1.5 text-xs text-zinc-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
          </span>
          {profile.role}
        </motion.div>

        <motion.h1 variants={item} className="mt-8 max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-7xl">
          {profile.name}
          <span className="block text-gradient">{profile.title}</span>
        </motion.h1>

        <motion.p variants={item} className="mt-8 max-w-2xl text-lg leading-relaxed text-zinc-400 sm:text-xl">
          {profile.tagline}
        </motion.p>

        <motion.p variants={item} className="mt-5 flex items-start gap-2 text-sm text-cyan">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
          {profile.now}
        </motion.p>

        <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/#work"
            className="rounded-full bg-gradient-to-r from-violet to-cyan px-6 py-3 text-sm font-semibold text-ink shadow-[0_0_40px_-8px] shadow-violet/60 transition hover:brightness-110"
          >
            See the work
          </Link>
          {site.resumePath && (
            <a href={site.resumePath} className="rounded-full border border-line px-6 py-3 text-sm font-medium text-white transition hover:bg-white/5">
              Download resume
            </a>
          )}
          <SocialLinks className="ml-1" />
        </motion.div>

        </div>
        <motion.div variants={item} className="hidden lg:block">
          <Portrait size="large" />
        </motion.div>
        </div>

        <motion.dl variants={item} className="mt-20 grid max-w-3xl grid-cols-1 gap-8 border-t border-line pt-10 sm:grid-cols-3">
          {profile.stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-4xl font-semibold tracking-tight text-white">{s.value}</dd>
              <dd className="mt-2 text-sm text-zinc-500">{s.label}</dd>
            </div>
          ))}
        </motion.dl>
      </motion.div>
    </section>
  );
}

/** Headshot with a violet-to-cyan gradient frame and soft glow. */
function Portrait({ size }: { size: "small" | "large" }) {
  const large = size === "large";
  return (
    <div className={`relative ${large ? "h-72 w-72" : "h-24 w-24"}`}>
      <div
        aria-hidden
        className={`absolute inset-0 bg-gradient-to-br from-violet to-cyan opacity-60 blur-2xl ${large ? "rounded-[2.5rem]" : "rounded-full"}`}
      />
      <div className={`relative h-full w-full bg-gradient-to-br from-violet to-cyan p-[2px] ${large ? "rounded-[2.5rem]" : "rounded-full"}`}>
        <Image
          src="/portrait.jpg"
          alt={profile.name}
          width={400}
          height={400}
          priority
          className={`h-full w-full object-cover ${large ? "rounded-[calc(2.5rem-2px)]" : "rounded-full"}`}
        />
      </div>
    </div>
  );
}
