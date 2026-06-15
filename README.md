# WarStats

WarStats is an unofficial premium Clash Royale Clan War analytics dashboard for serious players and clan leaders.

Claim ideas:
- Clan War analytics built for serious players.
- Track wars. Analyze decks. Improve faster.
- The modern Clash Royale war stats dashboard.

This content is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy.

## Features

- Player lookup by tag with overview, battle history, decks, cards, badges, clan and raw API transparency.
- Clan War analytics: War Impact Score, CW Reliability, Participation Index, Recent War Form and War Deck Performance.
- Clan dashboard with member table, current river race, warlog trend, contribution ranking, inactive members and clan health.
- Compare page for two players or two clans.
- Rankings/discover page.
- SEO landing pages, sitemap generator, robots.txt, metadata, Open Graph, manifest and JSON-LD.
- Server-side Clash Royale API proxy layer so the API token is never exposed to the client.
- Configurable API base URL for official API or a future fixed-IP proxy.
- `/api/health/clash` health check route for production diagnostics.
- Optional `/api/meta/decks` integration for a legal live meta deck data provider.
- Optional `/api/search/players` integration for a legal player-name index.
- Cache layer with Upstash Redis REST support and in-memory fallback.
- AdSense-ready `AdSlot` component, `ads.txt` placeholder and consent banner placeholder.

## Installation

```bash
pnpm install
pnpm dev
```

If your shell does not have Node installed, use the bundled Codex runtime path shown in the Codex app context.

## Environment Variables

Copy `.env.example` to `.env.local`.

```env
CLASH_ROYALE_API_TOKEN=
CLASH_ROYALE_API_BASE_URL=https://api.clashroyale.com/v1
USE_MOCKS=false
NEXT_PUBLIC_SITE_URL=https://warstats.info
NEXT_PUBLIC_ADSENSE_CLIENT_ID=
META_DECKS_API_URL=
META_DECKS_API_TOKEN=
PLAYER_SEARCH_INDEX_URL=
PLAYER_SEARCH_INDEX_TOKEN=
```

`META_DECKS_API_URL` and `PLAYER_SEARCH_INDEX_URL` are optional integrations. WarStats does not fabricate live meta decks or global player-name search results when no legal provider/index is configured.

For local UI development without a token only:

```env
USE_MOCKS=true
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Validate the environment:

```bash
pnpm validate:env
```

## Clash Royale API And Vercel IP Issue

The official Clash Royale API binds API keys to allowed IP addresses. Vercel Hobby/standard serverless deployments do not provide one stable outbound IP, so production may return:

```text
Invalid authorization: API key does not allow access from IP ...
```

WarStats supports a proxy by changing:

```env
CLASH_ROYALE_API_BASE_URL=https://your-fixed-ip-proxy.example.com/v1
```

See `docs/clash-api-vercel-ip-issue.md`.

## Health Check

Open the human-readable page:

```text
https://warstats.info/api-health
```

Open the JSON route:

```text
https://warstats.info/api/health/clash
```

The response never leaks the token. It reports whether the base URL is reachable, whether a token is configured and whether `/cards` can be called.

## Vercel Deployment

1. Import the project in Vercel.
2. Add environment variables from `.env.example`.
3. Set `NEXT_PUBLIC_SITE_URL=https://warstats.info`.
4. Set `USE_MOCKS=false`.
5. Configure either a valid official API token from an allowed IP or a fixed-IP proxy.
6. Deploy.

## IONOS Domain Setup

Add both domains in Vercel:

- `warstats.info`
- `www.warstats.info`

IONOS DNS:

- A `@` -> `216.198.79.1`
- CNAME `www` -> `cname.vercel-dns.com`

Do not enable IONOS Webspace/CDN/Cloudflare in front of Vercel unless you intentionally manage SSL/CDN there. Remove old AAAA records unless Vercel specifically asks for them. See `docs/deployment-vercel-ionos.md`.

## Branding

- App name, domain and primary metadata: `src/lib/site.ts`.
- Header/footer logo text flows from `siteConfig.name`.
- PWA manifest: `src/app/manifest.ts`.
- Name research: `docs/name-ideas.md`.
- Hero/OG asset: `public/assets/generated/analytics-hero.png`.

## Adding API Endpoints

1. Add types in `src/lib/clash/types.ts`.
2. Add a cached loader in `src/lib/clash/client.ts`.
3. Expose it through `src/app/api/.../route.ts` when client components need it.
4. Add transparency notes for unavailable or derived fields.
5. Keep token usage server-side only.

## Production Checklist

- `pnpm validate:env`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm build`
- Confirm `/api-health` and `/api/health/clash`.
- Confirm Vercel domain shows Valid Configuration.
- Replace privacy, terms and contact templates with legal text for your jurisdiction.
- Submit `https://warstats.info/sitemap.xml` in Google Search Console.
