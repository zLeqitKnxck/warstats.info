# WarPulse

Premium, unofficial Clash Royale player, deck and clan-war analytics built with Next.js App Router, TypeScript and Tailwind CSS.

This content is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy.

## Features

- Player lookup by tag with overview, battle history, decks, cards, badges, clan and raw API transparency.
- CW-focused derived metrics: War Impact, CW Reliability, Participation Index, Deck Diversity and recent war form.
- Clan dashboard with member table, current river race, warlog trend, contribution ranking, inactive members and clan health.
- Compare page for two players or two clans.
- Rankings/discover page.
- SEO landing pages, sitemap generator, robots.txt, metadata, Open Graph and JSON-LD.
- Server-side Clash Royale API proxy so the API token is never exposed to the client.
- Cache layer with Upstash Redis REST support and in-memory fallback.
- AdSense-ready `AdSlot` component, `ads.txt` placeholder and consent banner placeholder.

## Installation

This repo uses `pnpm`.

```bash
pnpm install
pnpm dev
```

If your shell does not have Node installed, use the bundled Codex runtime path shown in the app context.

## Local Development

Copy `.env.example` to `.env.local`.

```bash
cp .env.example .env.local
```

For UI development without a Clash Royale API token:

```env
USE_MOCKS=true
```

Then open `http://localhost:3000`.

## API Key Setup

1. Create an API token at https://developer.clashroyale.com/.
2. Add it to `.env.local`:

```env
CLASH_ROYALE_API_TOKEN=your_server_side_token
CLASH_ROYALE_API_BASE_URL=https://api.clashroyale.com/v1
USE_MOCKS=false
```

The token is only read from server code in `src/lib/clash/client.ts`.

## Deployment On Vercel

1. Push the repo to GitHub.
2. Import the project in Vercel.
3. Add environment variables from `.env.example`.
4. Set `NEXT_PUBLIC_SITE_URL` to your production domain.
5. Keep `USE_MOCKS=false`.
6. Deploy.

## AdSense Later

Ads are placeholders until you set:

```env
NEXT_PUBLIC_ENABLE_ADS=true
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
```

Update `public/ads.txt` after AdSense approval. The layout reserves ad space to reduce CLS.

## Branding

- App name and domain: `src/lib/site.ts`.
- Name ideas: `docs/name-ideas.md`.
- Hero/OG asset: `public/assets/generated/analytics-hero.png`.
- Footer disclaimer: `src/components/site/footer.tsx`.

## Assets

Allowed asset policy is documented in `docs/assets-policy.md`.

Suggested folders:

- `public/assets/cards`
- `public/assets/icons`
- `public/assets/placeholders`
- `public/assets/generated`

Use only official API images, compliant fan kit assets or original neutral assets.

## Adding API Endpoints

1. Add types in `src/lib/clash/types.ts`.
2. Add a cached loader in `src/lib/clash/client.ts`.
3. Expose it through `src/app/api/.../route.ts` when client components need it.
4. Add transparency notes for any unavailable or derived fields.

## Known API Limits

See `docs/api-limitations.md`.

Important boundaries:

- Battlelog is recent only.
- Player lifetime war history cannot be fully reconstructed before tracking starts.
- Fame and repair points are clan river-race data, not player battlelog data.
- Derived metrics are not official values.
- 429 rate limits require cache and backoff.

## Launch To-Do

- Pick final brand and verify domain/trademark availability.
- Replace privacy, terms and contact templates with legal text for your jurisdiction.
- Configure real Clash Royale API token.
- Configure production URL and sitemap.
- Add Redis-compatible cache for production traffic.
- Set up monitoring and error logging without sensitive tokens.
- Submit sitemap in Google Search Console.
- Add original launch guides from `docs/seo-strategy.md`.
