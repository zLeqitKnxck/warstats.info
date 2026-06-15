import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ApiErrorCard } from "@/components/api-error-card";
import { ClanDashboard } from "@/components/clan-dashboard";
import { buildClanAnalytics } from "@/lib/analytics/clan";
import { ClashApiError, getClanBundle } from "@/lib/clash/client";
import { displayTag, normalizeTag } from "@/lib/clash/tags";
import { siteConfig } from "@/lib/site";

export async function clanMetadata(tag: string): Promise<Metadata> {
  try {
    const bundle = await getClanBundle(tag);
    const title = `${bundle.clan.name} ${displayTag(bundle.clan.tag)} Clan Stats`;
    const description = `Clan overview, member activity, current river race, warlog and recruitment summary for ${bundle.clan.name}.`;
    return {
      title,
      description,
      alternates: { canonical: `${siteConfig.url}/clan/${normalizeTag(tag)}` },
      openGraph: { title, description, images: [siteConfig.ogImage] },
      twitter: { title, description, images: [siteConfig.ogImage] }
    };
  } catch {
    return {
      title: "Clan Stats",
      description: "Clan stats, river race overview, member contribution and clan war analytics."
    };
  }
}

export async function ClanStatsPage({ tag }: { tag: string }) {
  try {
    const bundle = await getClanBundle(tag);
    const analytics = buildClanAnalytics(bundle.clan, bundle.currentRiverRace, bundle.riverRaceLog);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      name: `${bundle.clan.name} clan stats`,
      url: `${siteConfig.url}/clan/${normalizeTag(tag)}`,
      about: {
        "@type": "Organization",
        name: bundle.clan.name,
        identifier: displayTag(bundle.clan.tag)
      }
    };

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <ClanDashboard bundle={bundle} analytics={analytics} />
      </>
    );
  } catch (error) {
    if (error instanceof ClashApiError && [400, 404].includes(error.status)) notFound();
    if (error instanceof ClashApiError) return <ApiErrorCard error={error} context="clan" />;
    throw error;
  }
}
