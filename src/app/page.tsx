import { BarChart3, DatabaseZap, History, Layers3, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";

import { AdSlot } from "@/components/ad-slot";
import { HomeHero } from "@/components/home-hero";
import { PlayerSearch } from "@/components/player-search";
import { SectionHeader } from "@/components/ui/panel";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Clash Royale Player Stats, Clan War Analytics and Deck Tracker",
  description:
    "Search player tags and clans, analyze recent battlelog data, clan war performance, deck usage and transparent API limitations.",
  alternates: { canonical: `${siteConfig.url}/` }
};

const features = [
  {
    icon: ShieldCheck,
    title: "Clan War / CW Focus",
    text: "War battles are detected from battlelog types and enriched with derived reliability, impact and participation scores."
  },
  {
    icon: Users,
    title: "Clan Analytics",
    text: "Clan overview, member table, river race standings, contribution ranking and inactive member signals."
  },
  {
    icon: Layers3,
    title: "Deck Intelligence",
    text: "Recent decks, current deck, archetype heuristics, average elixir, four-card cycle and copy links."
  },
  {
    icon: History,
    title: "Battle History",
    text: "Filter recent battles by type, result and war status with crowns, opponents and deck cards."
  },
  {
    icon: DatabaseZap,
    title: "API Transparency",
    text: "Every unavailable or derived metric is labeled instead of faked. The token stays server-side."
  },
  {
    icon: BarChart3,
    title: "SEO-Ready Landing Pages",
    text: "Clean metadata, sitemap, structured content, FAQ blocks and internal links for long-term growth."
  }
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteConfig.name,
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    description: siteConfig.description,
    url: siteConfig.url
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeHero />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <AdSlot id="home-top-display" label="Top display ad" />
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Feature set" title="Built for serious player and clan decisions">
          <p>
            The product favors fast lookup, clean comparison and honest data labels. It uses the official API where
            available and prepares the architecture for historical snapshots once a database is connected.
          </p>
        </SectionHeader>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className="rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-panel">
                <Icon className="h-6 w-6 text-neon-pink" />
                <h3 className="mt-4 text-xl font-black text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{feature.text}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section className="border-y border-white/10 bg-white/[0.025]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
          <div>
            <SectionHeader eyebrow="Clan war tracker" title="A stronger CW dashboard starts with honest coverage">
              <p>
                The official API exposes player profile data, recent battlelogs, clan profile data, current river
                race, river race log and rankings. Individual long-term war history is not complete unless the app
                starts saving snapshots after launch. This site is designed around that boundary.
              </p>
            </SectionHeader>
            <div className="mt-8">
              <PlayerSearch sticky />
            </div>
          </div>
          <AdSlot id="home-sidebar" variant="sidebar" label="Desktop sidebar ad" className="hidden lg:flex" />
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="SEO content" title="Player stats, deck stats and clan war stats without shortcuts">
          <p>
            Use WarPulse to inspect public player performance, understand recent decks and compare clan war
            contribution using white-hat, indexable pages. No cloaking, scraped private data, fake leaderboards or
            hidden text are used. Pages are rendered with semantic HTML, canonical URLs and structured internal links.
          </p>
        </SectionHeader>
      </section>
    </>
  );
}
