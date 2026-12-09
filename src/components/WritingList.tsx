import Link from "next/link";
import { formatDate, type WritingItem } from "@/lib/writing";
import { ArrowIcon } from "./Icons";

export function WritingList({ items }: { items: WritingItem[] }) {
  if (items.length === 0) {
    return <p className="text-zinc-500">No posts yet.</p>;
  }
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((p) => {
        const external = p.source === "substack";
        const inner = (
          <>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 text-xs text-zinc-500">
                <time dateTime={p.date}>{formatDate(p.date)}</time>
                <span className={`rounded-full px-2 py-0.5 font-mono uppercase tracking-wider ${external ? "bg-[#ff6719]/10 text-[#ff8a4c]" : "bg-violet/10 text-violet"}`}>
                  {external ? "Substack" : "Note"}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-medium text-white transition group-hover:text-gradient">{p.title}</h3>
              {p.summary && <p className="mt-1 line-clamp-2 text-zinc-400">{p.summary}</p>}
            </div>
            <ArrowIcon className="h-5 w-5 shrink-0 text-zinc-600 transition group-hover:text-white" />
          </>
        );
        const cls = "group flex items-center gap-6 py-6";
        return (
          <li key={p.href}>
            {external ? (
              <a href={p.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
            ) : (
              <Link href={p.href} className={cls}>{inner}</Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
