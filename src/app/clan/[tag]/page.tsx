import type { Metadata } from "next";

import { ClanStatsPage, clanMetadata } from "@/components/pages/clan-stats-page";

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  const { tag } = await params;
  return clanMetadata(tag);
}

export default async function Page({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  return <ClanStatsPage tag={tag} />;
}
