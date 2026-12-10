"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { categories, profile } from "@/content/profile";
import { ArrowIcon } from "./Icons";

export function ProjectGrid() {
  const [filter, setFilter] = useState<string>("All");
  const shown = profile.projects.filter((p) => filter === "All" || p.category === filter);

  return (
    <LayoutGroup>
      <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {categories.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={filter === c}
            onClick={() => setFilter(c)}
            className={`relative rounded-full px-4 py-2 text-sm transition ${filter === c ? "text-ink" : "text-zinc-400 hover:text-white"}`}
          >
            {filter === c && (
              <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-violet to-cyan" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />
            )}
            <span className="relative font-medium">{c}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <motion.div
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
            >
              <Link href={`/work/${p.slug}`} className="card group flex h-full flex-col p-7">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan">{p.category}</span>
                  <span className="text-xs text-zinc-500">{p.year}</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{p.title}</h3>
                <p className="mt-1 text-sm text-zinc-500">{p.org}</p>
                <p className="mt-4 flex-1 text-[15px] leading-relaxed text-zinc-400">{p.summary}</p>
                <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
                  <span className="text-sm text-zinc-300">{p.role}</span>
                  <span className="flex items-center gap-1 text-sm text-violet transition group-hover:translate-x-0.5 group-hover:text-white">
                    Case study <ArrowIcon />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  );
}
