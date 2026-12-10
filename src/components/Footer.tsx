import Link from "next/link";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row">
        <p className="text-sm text-zinc-500">
          © {new Date().getFullYear()} {profile.name}
        </p>
        <div className="flex items-center gap-6 text-sm text-zinc-500">
          <Link href="/" className="hover:text-white">Professional</Link>
          <Link href="/personal" className="hover:text-white">Personal</Link>
          <Link href="/writing" className="hover:text-white">Writing</Link>
        </div>
        <SocialLinks />
      </div>
      {site.disclaimer && (
        <p className="mx-auto max-w-6xl px-6 pb-8 text-center text-xs text-zinc-600 sm:text-left">{site.disclaimer}</p>
      )}
    </footer>
  );
}
