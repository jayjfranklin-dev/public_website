import { site } from "@/content/site";
import { SubstackIcon } from "./Icons";

/** Substack's own embeddable subscribe form. Hidden until substackUrl is set. */
export function SubstackSubscribe() {
  if (!site.substackUrl) return null;
  const base = site.substackUrl.replace(/\/$/, "");
  return (
    <div className="card overflow-hidden p-8">
      <div className="flex items-center gap-3 text-white">
        <SubstackIcon className="h-5 w-5 text-[#ff6719]" />
        <h3 className="text-lg font-semibold">Get new essays by email</h3>
      </div>
      <p className="mt-2 text-zinc-400">Longer writing goes out on Substack first.</p>
      <iframe
        src={`${base}/embed`}
        title="Subscribe on Substack"
        className="mt-6 h-[150px] w-full rounded-xl bg-white"
        loading="lazy"
      />
    </div>
  );
}
