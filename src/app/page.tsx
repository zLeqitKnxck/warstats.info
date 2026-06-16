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
    title: "Recruiting Readiness",
    text: "Fast player checks for war reliability, activity, deck depth and role fit."
  },
  {
    icon: Users,
    title: "Clan War Analytics",
    text: "River race standings, member contribution and participation signals in one dashboard."
  },
  {
    icon: Layers3,
    title: "Deck Intelligence",
    text: "Recent decks, archetypes, swap ideas, copy links and no-overlap war deck sets."
  },
  {
    icon: History,
    title: "Battle Form",
    text: "Recent battles, crowns, opponents, deck cards and war-relevant result filters."
  },
  {
    icon: DatabaseZap,
    title: "Honest Data",
    text: "Official, derived, cached and unavailable metrics are labeled clearly."
  },
  {
    icon: BarChart3,
    title: "Rankings",
    text: "Player and clan leaderboards with filters, search and snapshot-based movement."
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeHero />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <AdSlot id="home-top-display" label="Top display ad" />
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Dashboard focus"
          title="Built for clan decisions, not generic stat browsing"
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-panel"
              >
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
            <SectionHeader
              eyebrow="Quick scout"
              title="Check a recruit while the roster decision is still fresh"
            />
            <div className="mt-8">
              <PlayerSearch sticky />
            </div>
          </div>
          <AdSlot
            id="home-sidebar"
            variant="sidebar"
            label="Desktop sidebar ad"
            className="hidden lg:flex"
          />
        </div>
      </section>
    </>
  );
}
