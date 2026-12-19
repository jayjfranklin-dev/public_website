import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { FabricBackground } from "@/components/FabricBackground";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${profile.name} · ${profile.title}`, template: `%s · ${profile.name}` },
  description: profile.tagline,
  openGraph: {
    type: "website",
    title: `${profile.name} · ${profile.title}`,
    description: profile.tagline,
    url: site.url,
    siteName: profile.name,
  },
  twitter: { card: "summary_large_image" },
  alternates: site.substackUrl
    ? { types: { "application/rss+xml": `${site.substackUrl.replace(/\/$/, "")}/feed` } }
    : undefined,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    url: site.url,
    sameAs: [site.linkedinUrl, site.substackUrl, site.githubUser && `https://github.com/${site.githubUser}`].filter(Boolean),
  };
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
        <FabricBackground />
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
