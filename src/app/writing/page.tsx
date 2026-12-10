import type { Metadata } from "next";
import { getAllWriting } from "@/lib/writing";
import { WritingList } from "@/components/WritingList";
import { SubstackSubscribe } from "@/components/SubstackSubscribe";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Writing",
  description: "Essays from Substack and shorter notes.",
};

export const revalidate = 3600;

export default async function Writing() {
  const items = await getAllWriting();
  return (
    <div className="relative overflow-hidden pt-36 pb-24">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-3xl px-6">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan">Writing</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight text-white">Essays & notes</h1>
          <p className="mt-6 text-lg text-zinc-400">
            Longer essays come from Substack. Shorter notes are published here.
          </p>
        </Reveal>
        <div className="mt-14">
          <WritingList items={items} />
        </div>
        <div className="mt-16">
          <SubstackSubscribe />
        </div>
      </div>
    </div>
  );
}
