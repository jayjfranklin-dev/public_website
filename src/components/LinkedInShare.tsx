import { LinkedInIcon } from "./Icons";

/** Opens LinkedIn's share dialog for a page on this site. */
export function LinkedInShare({ url }: { url: string }) {
  const href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-zinc-300 transition hover:border-[#0a66c2] hover:text-white"
    >
      <LinkedInIcon className="h-4 w-4" /> Share on LinkedIn
    </a>
  );
}
