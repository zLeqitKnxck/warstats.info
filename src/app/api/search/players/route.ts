import { NextRequest, NextResponse } from "next/server";

import { mockClan, mockPlayer } from "@/lib/clash/mock-data";
import type { Player } from "@/lib/clash/types";

type PlayerSuggestion = {
  tag: string;
  name: string;
  expLevel?: number;
  trophies?: number;
  clan?: { tag: string; name: string };
  source: "local" | "configured-index" | "mock";
};

function fromMock(query: string): PlayerSuggestion[] {
  const pool: PlayerSuggestion[] = [
    {
      tag: mockPlayer.tag,
      name: mockPlayer.name,
      expLevel: mockPlayer.expLevel,
      trophies: mockPlayer.trophies,
      clan: mockPlayer.clan,
      source: "mock"
    },
    ...(mockClan.memberList || []).map((member) => ({
      tag: member.tag,
      name: member.name,
      expLevel: member.expLevel,
      trophies: member.trophies,
      clan: { tag: mockClan.tag, name: mockClan.name },
      source: "mock" as const
    }))
  ];
  const normalized = query.toLowerCase();
  return pool.filter((item) => item.name.toLowerCase().includes(normalized)).slice(0, 8);
}

async function fromConfiguredIndex(query: string) {
  const url = process.env.PLAYER_SEARCH_INDEX_URL;
  if (!url) return null;

  const response = await fetch(`${url}${url.includes("?") ? "&" : "?"}q=${encodeURIComponent(query)}`, {
    headers: {
      Accept: "application/json",
      ...(process.env.PLAYER_SEARCH_INDEX_TOKEN
        ? { Authorization: `Bearer ${process.env.PLAYER_SEARCH_INDEX_TOKEN}` }
        : {})
    },
    cache: "no-store"
  });
  if (!response.ok) throw new Error("Search index request failed");
  const payload = (await response.json()) as { players?: Player[]; suggestions?: PlayerSuggestion[] };
  const players = payload.suggestions || payload.players || [];
  return players.slice(0, 8).map((player) => ({
    tag: player.tag,
    name: player.name,
    expLevel: "expLevel" in player ? player.expLevel : undefined,
    trophies: "trophies" in player ? player.trophies : undefined,
    clan: player.clan,
    source: "configured-index" as const
  }));
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";
  if (q.length < 2) {
    return NextResponse.json({ configured: Boolean(process.env.PLAYER_SEARCH_INDEX_URL), suggestions: [] });
  }

  try {
    const indexed = await fromConfiguredIndex(q);
    if (indexed) {
      return NextResponse.json({
        configured: true,
        source: "configured-index",
        suggestions: indexed,
        message: "Name suggestions are served by the configured player search index."
      });
    }
  } catch {
    return NextResponse.json(
      {
        configured: Boolean(process.env.PLAYER_SEARCH_INDEX_URL),
        source: "configured-index",
        suggestions: [],
        message: "The configured player search index is unavailable right now."
      },
      { status: 502 }
    );
  }

  const suggestions = process.env.USE_MOCKS === "true" ? fromMock(q) : [];
  return NextResponse.json({
    configured: false,
    source: process.env.USE_MOCKS === "true" ? "mock" : "local",
    suggestions,
    message:
      "The official Clash Royale API does not expose global player-name search. Configure PLAYER_SEARCH_INDEX_URL for production name suggestions."
  });
}
