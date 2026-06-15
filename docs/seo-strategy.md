# SEO Strategy

## Keyword Groups

- Player stats: "Clash Royale player stats", "player tag lookup", "battle history tracker", "player profile stats".
- Clan stats: "clan tracker", "clan member activity", "clan contribution", "clan health".
- Clan war: "clan war stats", "CW stats", "river race tracker", "war deck performance".
- Deck stats: "deck stats", "deck winrate", "deck checker", "best war decks".
- Compare: "compare players", "compare clans", "war stats comparison".

## Content Clusters

- `/player-stats` links to player lookup, battle history, cards and badges.
- `/clan-war-stats` links to clan war tracker, best war decks and clan pages.
- `/deck-stats` links to best war decks, current deck and deck copy workflows.
- `/rankings` becomes the hub for location and leaderboard pages.
- `/tools` links to compare, favorites, share cards and future exports.

## Programmatic SEO Ideas

- Location ranking pages from `/locations` API.
- Indexable player and clan pages only when a valid tag is requested or when curated.
- Clan war glossary pages for "fame", "repair points", "boat attacks" and "war decks used".
- Deck archetype pages based on owned original explanations, not copied competitor content.
- Monthly "state of war decks" articles once historical snapshots exist.

## Internal Link Structure

- Footer links legal pages and fan content policy.
- Home links CW stats, rankings and core lookup.
- Player pages link to clan pages when clan data is present.
- Clan pages link to member/player pages where tags are available.
- Landing pages link to related pages through the shared related block.

## Technical SEO Checklist

- Metadata titles and descriptions for every route.
- Dynamic metadata for player and clan pages.
- Canonical URLs using `NEXT_PUBLIC_SITE_URL`.
- Open Graph and Twitter card image.
- `src/app/sitemap.ts` generator.
- `public/robots.txt`.
- Semantic headings and accessible tables.
- JSON-LD for home, player, clan and landing pages.
- Fast server-rendered initial pages.
- Stable ad containers to avoid CLS.

## Launch Plan

1. Choose final brand and domain after trademark and domain checks.
2. Set `NEXT_PUBLIC_SITE_URL=https://warstats.info`.
3. Add the official Clash Royale API token to Vercel environment variables.
4. Keep `USE_MOCKS=false` in production.
5. Replace legal templates with jurisdiction-specific text.
6. Submit sitemap to Google Search Console.
7. Publish 5 to 10 original guide pages before scaling programmatic pages.

## 30 Content Ideas

1. How to read recent battlelog data.
2. What CW Reliability means.
3. How river race fame differs from repair points.
4. Why battlelog history is limited.
5. Best way to prepare four war decks.
6. How to evaluate deck diversity.
7. What makes a clan healthy.
8. How to identify inactive clan members.
9. How to compare two players fairly.
10. How to compare two clans fairly.
11. Understanding average elixir.
12. Understanding four-card cycle.
13. Cycle vs control deck basics.
14. Beatdown deck fundamentals.
15. Bait deck fundamentals.
16. Bridge spam deck fundamentals.
17. Siege deck fundamentals.
18. Graveyard control fundamentals.
19. What official API data can expose.
20. What official API data cannot expose.
21. How historical snapshots improve analytics.
22. Clan leader weekly review checklist.
23. War day participation checklist.
24. How to use current river race data.
25. Interpreting warlog timelines.
26. How to avoid overreacting to small sample sizes.
27. Building a balanced war roster.
28. Reading matchup quality with incomplete data.
29. How ad-light stat sites can stay fast.
30. White-hat SEO for gaming stat pages.

## Long-Term Authority

Build authority through original explanations, transparent methodology, consistent data quality, useful internal tools and clear legal compliance. Do not use cloaking, keyword stuffing, hidden text, copied competitor content or link spam.

## WarStats Domain Notes

- Main canonical domain: `https://warstats.info`.
- `www.warstats.info` redirects to the apex domain through `middleware.ts`.
- Do not use Vercel preview URLs as canonical URLs.
- Keep `/api/health/clash` in operations docs and support flows rather than SEO navigation.
- Use original DeckAI/CWStats-inspired feature language, not copied competitor wording.
