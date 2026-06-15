import { z } from "zod";

import { withCache } from "@/lib/cache";
import { encodeTagForApi, validateTag } from "./tags";
import type {
  BattleLogEntry,
  Clan,
  ClanBundle,
  ClanWarLog,
  ClashCard,
  Player,
  PlayerBundle,
  RankingBundle,
  RiverRace
} from "./types";
import { mockBattlelog, mockCards, mockClan, mockPlayer, mockRiverRace, mockWarLog } from "./mock-data";

export const defaultClashApiBaseUrl = "https://api.clashroyale.com/v1";

const errorSchema = z.object({
  reason: z.string().optional(),
  message: z.string().optional(),
  type: z.string().optional()
});

const ttl = {
  player: 60,
  battlelog: 60,
  clan: 90,
  cards: 60 * 60 * 24,
  rankings: 60 * 15,
  wars: 60 * 3
};

export class ClashApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly reason?: string,
    readonly code: ClashApiErrorCode = "API_ERROR",
    readonly hint = "Check the Clash Royale API configuration and try again."
  ) {
    super(message);
  }
}

export type ClashApiErrorCode =
  | "MISSING_TOKEN"
  | "INVALID_TOKEN"
  | "IP_NOT_ALLOWED"
  | "RATE_LIMITED"
  | "INVALID_TAG"
  | "NOT_FOUND"
  | "API_UNREACHABLE"
  | "API_ERROR";

export function getClashApiBaseUrl() {
  return (process.env.CLASH_ROYALE_API_BASE_URL || defaultClashApiBaseUrl).replace(/\/+$/, "");
}

function shouldUseMocks() {
  return process.env.USE_MOCKS === "true";
}

function classifyApiError(status: number, message: string, reason?: string): Pick<ClashApiError, "code" | "hint"> {
  const normalized = `${message} ${reason || ""}`.toLowerCase();
  if (status === 429) {
    return {
      code: "RATE_LIMITED",
      hint: "The API rate limit was reached. Wait briefly or increase cache duration."
    };
  }
  if (status === 404) {
    return {
      code: "NOT_FOUND",
      hint: "Check the player or clan tag and try again."
    };
  }
  if (status === 400) {
    return {
      code: "INVALID_TAG",
      hint: "Use a valid player or clan tag with or without the # prefix."
    };
  }
  if (status === 401 || status === 403) {
    if (normalized.includes("ip") || normalized.includes("allow access")) {
      return {
        code: "IP_NOT_ALLOWED",
        hint: "Use a proxy or deploy on a server with a fixed outbound IP."
      };
    }
    return {
      code: "INVALID_TOKEN",
      hint: "Create a valid Clash Royale API token and configure it server-side."
    };
  }
  return {
    code: "API_ERROR",
    hint: "The Clash Royale API returned an unexpected error."
  };
}

async function apiGet<T>(path: string): Promise<T> {
  const token = process.env.CLASH_ROYALE_API_TOKEN;
  if (!token) {
    throw new ClashApiError(
      "Missing CLASH_ROYALE_API_TOKEN",
      401,
      "missingToken",
      "MISSING_TOKEN",
      "Add CLASH_ROYALE_API_TOKEN in Vercel or enable USE_MOCKS=true for local development."
    );
  }

  let lastError: ClashApiError | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    let res: Response;
    try {
      res = await fetch(`${getClashApiBaseUrl()}${path}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json"
        },
        cache: "no-store"
      });
    } catch {
      throw new ClashApiError(
        "The Clash Royale API is not reachable from this deployment.",
        503,
        "networkError",
        "API_UNREACHABLE",
        "Check CLASH_ROYALE_API_BASE_URL or the configured proxy."
      );
    }

    if (res.ok) return (await res.json()) as T;

    const payload = errorSchema.safeParse(await res.json().catch(() => ({})));
    const reason = payload.success ? payload.data.reason : undefined;
    const message = payload.success
      ? payload.data.message || payload.data.reason || res.statusText
      : res.statusText;

    const classified = classifyApiError(res.status, message, reason);
    lastError = new ClashApiError(message, res.status, reason, classified.code, classified.hint);

    if (![429, 500, 503].includes(res.status) || attempt === 2) break;

    const retryAfter = Number(res.headers.get("retry-after"));
    const delayMs = Number.isFinite(retryAfter)
      ? retryAfter * 1000
      : Math.pow(2, attempt) * 450 + Math.round(Math.random() * 150);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  throw lastError || new ClashApiError("Unknown Clash Royale API error", 500);
}

async function getCardsLive() {
  return withCache("cards:all", ttl.cards, async () => {
    const response = await apiGet<{ items?: ClashCard[] }>("/cards");
    return response.items || [];
  });
}

export async function getPlayerBundle(tagInput: string): Promise<PlayerBundle> {
  if (!validateTag(tagInput)) {
    throw new ClashApiError(
      "Invalid player tag format",
      400,
      "badRequest",
      "INVALID_TAG",
      "Use a valid player tag with characters 0289CGJLPQRUVY."
    );
  }

  if (shouldUseMocks()) {
    return {
      player: { ...mockPlayer, tag: `#${tagInput.replace(/^#/, "").toUpperCase()}` },
      battlelog: mockBattlelog,
      cards: mockCards,
      meta: {
        source: "mock",
        cache: "none",
        refreshedAt: new Date().toISOString(),
        limitations: [
          "Demo mode is active because USE_MOCKS=true or no API token is configured.",
          "Mock data is for UI development only and must not be presented as live player data."
        ]
      }
    };
  }

  const encoded = encodeTagForApi(tagInput);
  const [playerResult, battlelogResult, cardsResult] = await Promise.all([
    withCache(`player:${encoded}`, ttl.player, () => apiGet<Player>(`/players/${encoded}`)),
    withCache(`battlelog:${encoded}`, ttl.battlelog, () =>
      apiGet<BattleLogEntry[]>(`/players/${encoded}/battlelog`)
    ),
    getCardsLive()
  ]);

  return {
    player: playerResult.data,
    battlelog: battlelogResult.data,
    cards: cardsResult.data,
    meta: {
      source: "official-api",
      cache:
        playerResult.cache === "hit" && battlelogResult.cache === "hit" && cardsResult.cache === "hit"
          ? "hit"
          : "miss",
      refreshedAt: [playerResult.refreshedAt, battlelogResult.refreshedAt, cardsResult.refreshedAt].sort().at(-1)!,
      limitations: [
        "Battlelog contains only recent battles returned by the official API.",
        "Player war history before this app starts tracking cannot be reconstructed completely.",
        "Derived metrics are calculated from public API fields and labeled in the UI."
      ]
    }
  };
}

export async function getClanBundle(tagInput: string): Promise<ClanBundle> {
  if (!validateTag(tagInput)) {
    throw new ClashApiError(
      "Invalid clan tag format",
      400,
      "badRequest",
      "INVALID_TAG",
      "Use a valid clan tag with characters 0289CGJLPQRUVY."
    );
  }

  if (shouldUseMocks()) {
    return {
      clan: { ...mockClan, tag: `#${tagInput.replace(/^#/, "").toUpperCase()}` },
      currentRiverRace: mockRiverRace,
      riverRaceLog: mockWarLog,
      warLog: mockWarLog,
      meta: {
        source: "mock",
        cache: "none",
        refreshedAt: new Date().toISOString(),
        limitations: [
          "Demo mode is active because USE_MOCKS=true or no API token is configured.",
          "Mock river race history is illustrative and not real clan performance."
        ]
      }
    };
  }

  const encoded = encodeTagForApi(tagInput);
  const [clanResult, riverResult, riverLogResult, warLogResult] = await Promise.allSettled([
    withCache(`clan:${encoded}`, ttl.clan, () => apiGet<Clan>(`/clans/${encoded}`)),
    withCache(`clan:${encoded}:current-river`, ttl.wars, () =>
      apiGet<RiverRace>(`/clans/${encoded}/currentriverrace`)
    ),
    withCache(`clan:${encoded}:river-log`, ttl.wars, () =>
      apiGet<ClanWarLog>(`/clans/${encoded}/riverracelog`)
    ),
    withCache(`clan:${encoded}:war-log`, ttl.wars, () =>
      apiGet<ClanWarLog>(`/clans/${encoded}/warlog`)
    )
  ]);

  if (clanResult.status === "rejected") throw clanResult.reason;

  return {
    clan: clanResult.value.data,
    currentRiverRace: riverResult.status === "fulfilled" ? riverResult.value.data : null,
    riverRaceLog: riverLogResult.status === "fulfilled" ? riverLogResult.value.data : null,
    warLog: warLogResult.status === "fulfilled" ? warLogResult.value.data : null,
    meta: {
      source: "official-api",
      cache: clanResult.value.cache,
      refreshedAt: clanResult.value.refreshedAt,
      limitations: [
        "War endpoints can omit participants or fame in edge cases returned by the official API.",
        "Long-term contribution trends require database snapshots after launch."
      ]
    }
  };
}

export async function checkClashApiHealth() {
  const checkedAt = new Date().toISOString();
  const tokenConfigured = Boolean(process.env.CLASH_ROYALE_API_TOKEN);
  const baseUrl = getClashApiBaseUrl();

  if (!tokenConfigured) {
    return {
      ok: false,
      baseUrl,
      tokenConfigured,
      checkedAt,
      errorCode: "MISSING_TOKEN" as ClashApiErrorCode,
      message: "CLASH_ROYALE_API_TOKEN is not configured.",
      hint: "Add the token in Vercel Project Settings or configure a server-side API proxy."
    };
  }

  try {
    const cards = await apiGet<{ items?: ClashCard[] }>("/cards");
    return {
      ok: true,
      baseUrl,
      tokenConfigured,
      checkedAt,
      sampleEndpoint: "/cards",
      sampleCount: cards.items?.length || 0
    };
  } catch (error) {
    if (error instanceof ClashApiError) {
      return {
        ok: false,
        baseUrl,
        tokenConfigured,
        checkedAt,
        errorCode: error.code,
        message:
          error.code === "IP_NOT_ALLOWED"
            ? "The configured Clash Royale API token is not allowed from this server IP."
            : error.message,
        hint: error.hint
      };
    }
    return {
      ok: false,
      baseUrl,
      tokenConfigured,
      checkedAt,
      errorCode: "API_ERROR" as ClashApiErrorCode,
      message: "Unexpected health check failure.",
      hint: "Check deployment logs without exposing secrets."
    };
  }
}

export async function getRankingBundle(): Promise<RankingBundle> {
  if (shouldUseMocks()) {
    return {
      players: [mockPlayer],
      clans: [mockClan],
      locations: [
        { id: 57000000, name: "Global" },
        { id: 32000006, name: "Germany", isCountry: true, countryCode: "DE" }
      ],
      meta: {
        source: "mock",
        cache: "none",
        refreshedAt: new Date().toISOString(),
        limitations: ["Mock rankings are for local UI development only. Production requires a configured API token."]
      }
    };
  }

  const [players, clans, locations] = await Promise.allSettled([
    withCache("rankings:players:global", ttl.rankings, () =>
      apiGet<{ items?: Player[] }>("/locations/global/rankings/players")
    ),
    withCache("rankings:clans:global", ttl.rankings, () =>
      apiGet<{ items?: Clan[] }>("/locations/global/rankings/clans")
    ),
    withCache("locations:all", ttl.cards, () =>
      apiGet<{ items?: RankingBundle["locations"] }>("/locations")
    )
  ]);

  const authError = [players, clans, locations]
    .filter((result): result is PromiseRejectedResult => result.status === "rejected")
    .map((result) => result.reason)
    .find(
      (reason) =>
        reason instanceof ClashApiError &&
        ["MISSING_TOKEN", "INVALID_TOKEN", "IP_NOT_ALLOWED", "RATE_LIMITED"].includes(reason.code)
    );
  if (authError) throw authError;

  const limitations = ["Rankings depend on leaderboard endpoints exposed by the official API."];
  if (players.status === "rejected") {
    limitations.push("Global player rankings are unavailable from the API right now.");
  }
  if (clans.status === "rejected") {
    limitations.push("Global clan rankings are unavailable from the API right now.");
  }
  if (locations.status === "rejected") {
    limitations.push("Location list is unavailable from the API right now.");
  }

  return {
    players: players.status === "fulfilled" ? players.value.data.items || [] : [],
    clans: clans.status === "fulfilled" ? clans.value.data.items || [] : [],
    locations: locations.status === "fulfilled" ? locations.value.data.items || [] : [],
    meta: {
      source: "official-api",
      cache:
        players.status === "fulfilled" &&
        clans.status === "fulfilled" &&
        locations.status === "fulfilled" &&
        players.value.cache === "hit" &&
        clans.value.cache === "hit" &&
        locations.value.cache === "hit"
          ? "hit"
          : "miss",
      refreshedAt:
        [
          players.status === "fulfilled" ? players.value.refreshedAt : null,
          clans.status === "fulfilled" ? clans.value.refreshedAt : null,
          locations.status === "fulfilled" ? locations.value.refreshedAt : null
        ]
          .filter(Boolean)
          .sort()
          .at(-1) || new Date().toISOString(),
      limitations
    }
  };
}
