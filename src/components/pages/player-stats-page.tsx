import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ApiErrorCard } from "@/components/api-error-card";
import { PlayerDashboard } from "@/components/player-dashboard";
import { buildPlayerAnalytics } from "@/lib/analytics/player";
import { ClashApiError, getPlayerBundle } from "@/lib/clash/client";
import { displayTag, normalizeTag } from "@/lib/clash/tags";
import { siteConfig } from "@/lib/site";

export async function playerMetadata(tag: string): Promise<Metadata> {
  try {
    const bundle = await getPlayerBundle(tag);
    const title = `${bundle.player.name} ${displayTag(bundle.player.tag)} Player Stats`;
    const description = `Live player stats, clan war metrics, battle history and deck analysis for ${bundle.player.name}.`;
    return {
      title,
      description,
      alternates: { canonical: `${siteConfig.url}/player/${normalizeTag(tag)}` },
      openGraph: { title, description, images: [siteConfig.ogImage] },
      twitter: { title, description, images: [siteConfig.ogImage] }
    };
  } catch {
    return {
      title: "Player Stats",
      description: "Player stats, battle history, decks and clan war analytics."
    };
  }
}

export async function PlayerStatsPage({ tag }: { tag: string }) {
  try {
    const bundle = await getPlayerBundle(tag);
    const analytics = buildPlayerAnalytics(bundle.player, bundle.battlelog);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      name: `${bundle.player.name} player stats`,
      url: `${siteConfig.url}/player/${normalizeTag(tag)}`,
      about: {
        "@type": "Person",
        name: bundle.player.name,
        identifier: displayTag(bundle.player.tag)
      }
    };

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <PlayerDashboard bundle={bundle} analytics={analytics} />
      </>
    );
  } catch (error) {
    if (error instanceof ClashApiError && [400, 404].includes(error.status)) notFound();
    if (error instanceof ClashApiError) return <ApiErrorCard error={error} context="player" />;
    throw error;
  }
}
