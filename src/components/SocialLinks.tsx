import { site } from "@/content/site";
import { GitHubIcon, LinkedInIcon, SubstackIcon } from "./Icons";

export function SocialLinks({ className = "" }: { className?: string }) {
  const links = [
    site.linkedinUrl && { href: site.linkedinUrl, label: "LinkedIn", Icon: LinkedInIcon },
    site.substackUrl && { href: site.substackUrl, label: "Substack", Icon: SubstackIcon },
    site.githubUser && { href: `https://github.com/${site.githubUser}`, label: "GitHub", Icon: GitHubIcon },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof GitHubIcon }[];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {links.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="grid h-10 w-10 place-items-center rounded-full border border-line text-zinc-400 transition hover:border-violet/60 hover:text-white"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}
