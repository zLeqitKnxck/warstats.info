import { NextResponse } from "next/server";

import type { MetaDeck } from "@/lib/analytics/ai-deck-builder";

type MetaDeckResponse = {
  configured: boolean;
  source: string;
  checkedAt: string;
  decks: MetaDeck[];
  message?: string;
};

export async function GET() {
  const checkedAt = new Date().toISOString();
  const source = process.env.META_DECKS_API_URL;

  if (!source) {
    return NextResponse.json({
      configured: false,
      source: "not-configured",
      checkedAt,
      decks: [],
      message:
        "No legal live meta deck source is configured. The official Clash Royale API does not expose global meta deck statistics."
    } satisfies MetaDeckResponse);
  }

  try {
    const response = await fetch(source, {
      headers: process.env.META_DECKS_API_TOKEN
        ? { Authorization: `Bearer ${process.env.META_DECKS_API_TOKEN}` }
        : undefined,
      cache: "no-store"
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          configured: true,
          source,
          checkedAt,
          decks: [],
          message: `Configured meta source returned ${response.status}.`
        } satisfies MetaDeckResponse,
        { status: 502 }
      );
    }

    const payload = (await response.json()) as { decks?: MetaDeck[] } | MetaDeck[];
    const decks = Array.isArray(payload) ? payload : payload.decks || [];

    return NextResponse.json({
      configured: true,
      source,
      checkedAt,
      decks: decks.slice(0, 50)
    } satisfies MetaDeckResponse);
  } catch {
    return NextResponse.json(
      {
        configured: true,
        source,
        checkedAt,
        decks: [],
        message: "Configured meta deck source is not reachable."
      } satisfies MetaDeckResponse,
      { status: 503 }
    );
  }
}
