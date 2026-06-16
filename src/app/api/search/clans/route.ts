import { NextRequest, NextResponse } from "next/server";

import { ClashApiError, searchClansByName } from "@/lib/clash/client";
import { mockClan } from "@/lib/clash/mock-data";

function fromMock(query: string) {
  const normalized = query.toLowerCase();
  return [mockClan]
    .filter((clan) => clan.name.toLowerCase().includes(normalized))
    .map((clan) => ({
      type: "clan" as const,
      tag: clan.tag,
      name: clan.name,
      members: clan.members,
      trophies: clan.clanScore,
      location: clan.location?.name,
      source: "mock" as const
    }));
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";
  if (q.length < 3) {
    return NextResponse.json({
      source: "official-api",
      suggestions: [],
      message: "Type at least 3 characters."
    });
  }

  if (process.env.USE_MOCKS === "true") {
    return NextResponse.json({ source: "mock", suggestions: fromMock(q) });
  }

  try {
    const clans = await searchClansByName(q);
    return NextResponse.json({
      source: "official-api",
      suggestions: clans.slice(0, 8).map((clan) => ({
        type: "clan" as const,
        tag: clan.tag,
        name: clan.name,
        members: clan.members,
        trophies: clan.clanScore,
        location: clan.location?.name,
        source: "official-api" as const
      })),
      message: clans.length
        ? "Clan suggestions come from the official clan search endpoint."
        : "No matching clans found."
    });
  } catch (error) {
    if (error instanceof ClashApiError) {
      return NextResponse.json(
        {
          source: "official-api",
          suggestions: [],
          message: error.hint,
          errorCode: error.code
        },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { source: "official-api", suggestions: [], message: "Clan search is unavailable." },
      { status: 500 }
    );
  }
}
