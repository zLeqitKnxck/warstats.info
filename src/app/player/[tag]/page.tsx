import type { Metadata } from "next";

import { PlayerStatsPage, playerMetadata } from "@/components/pages/player-stats-page";

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  const { tag } = await params;
  return playerMetadata(tag);
}

export default async function Page({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  return <PlayerStatsPage tag={tag} />;
}
