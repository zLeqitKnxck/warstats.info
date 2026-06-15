import type { Metadata } from "next";

import { CompareTool } from "@/components/compare-tool";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Compare Players and Clans",
  description: "Compare two players or two clans by public stats, war performance, decks and ranking signals.",
  alternates: { canonical: `${siteConfig.url}/compare` }
};

export default function ComparePage() {
  return <CompareTool />;
}
