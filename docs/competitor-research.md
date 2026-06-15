# Competitor Research

Research date: 2026-06-15

Sources:
- Official Clash Royale API landing page: https://developer.clashroyale.com/
- Generated endpoint map for the official API: https://pypi.org/project/pyroyale/
- Supercell Fan Content Policy: https://supercell.com/en/fan-content-policy/
- RoyaleAPI homepage and deck stats: https://royaleapi.com/ and https://royaleapi.com/decks/stats
- RoyaleAPI CW2 tools article: https://royaleapi.com/blog/clan-wars-2-tools
- Stats Royale: https://statsroyale.com/
- Deck Shop deck checker: https://www.deckshop.pro/check/my-deck
- Pixel Crux tools: https://pixelcrux.com/Clash_Royale/

## Feature Matrix

| Feature | RoyaleAPI | Stats Royale | Deck Shop | Pixel Crux | WarStats target |
| --- | --- | --- | --- | --- | --- |
| Player lookup | Strong | Strong | Basic via deck load | Basic | Strong |
| Clan lookup | Strong | Medium | Limited | Basic | Strong |
| Recent battlelog | Strong | Medium | Deck-focused | Basic | Strong |
| Clan Wars 2 / river race | Very strong | Limited | Weak | Weak | Core focus |
| War member contribution | Strong | Weak | None | Weak | Core focus |
| Deck search/meta | Very strong | Strong | Strong | Limited | V1 after API-safe data |
| Deck checker | Medium | Medium | Very strong | Limited | Heuristic MVP |
| API transparency | Medium | Low | Low | Low | High |
| SEO landing structure | Strong | Medium | Strong | Medium | Strong |
| Premium analytics feel | Dense utility | Older app feel | Friendly tool feel | Simple utility | Premium SaaS/gaming dashboard |

## Strengths

RoyaleAPI:
- Deepest ecosystem, strong deck/card pages, player and clan tooling.
- Strong CW2 features: current river race, river race log, analytics, boat attacks and war decks used.
- Rich content engine and community presence.

Stats Royale:
- Familiar player tracker positioning.
- Useful for casual users who want profile and progress information quickly.
- App-store presence and approachable language.

Deck Shop:
- Excellent deck checker and builder flows.
- Clear education around deck composition.
- Strong card selection UX and multilingual footprint.

Pixel Crux and similar tools:
- Lightweight, easy to scan, low-friction lookup.
- Good for simple public stat access.

## Weaknesses And Gaps

- Many tools blur derived, estimated and official values.
- CW2 insights are often dense and leader-oriented, but not always presented as executive summaries.
- Deck analysis is either very meta-data heavy or very heuristic; few products explain why a deck score exists.
- Ad-heavy layouts can feel dated or unstable on mobile.
- API limitations are rarely surfaced prominently.
- Historical clan health requires persistent snapshots, but many tools do not explain that boundary.

## UX Patterns Worth Keeping

- Fast tag search from every page.
- Tabs for profile sections.
- Dense but sortable member tables.
- Color-coded contribution and zero-participation rows.
- Deck copy links and compact card grids.
- Clear "how to find tag" support for new users.

## How WarStats Improves

- CW-first information architecture: war impact, reliability, participation and contribution appear early.
- API transparency panel on player and clan pages.
- Premium dark dashboard style with stable ad slots and no mobile ad pressure.
- Derived metrics are documented and labeled.
- Roadmap explicitly separates current API data from future historical tracking.
- SEO pages are white-hat content clusters rather than keyword-stuffed doorway pages.

## Priorities

MVP:
- Player lookup, clan lookup, battlelog, current deck, recent deck extraction.
- Basic CW derived metrics from battlelog.
- Current river race and river race log for clans.
- API transparency and limitation docs.
- AdSense-ready layout placeholders.

V1:
- Strong clan war dashboard, compare tool, better charts, favorites and share cards.
- More refined deck archetype heuristics.
- Location/ranking landing pages.

Advanced / Premium:
- Historical snapshots with PostgreSQL.
- Player and clan alerts.
- Clan management insights and churn tracking.
- Advanced war predictions clearly labeled as predictive, not official.
- Exportable reports for clan leaders.

## DeckAI Analysis

Source: https://deckai.app/en-US/ and https://deckai.app/en-US/guide

DeckAI feels like a modern AI product rather than a traditional fan stats site. Its strongest UX idea is that every tool answers a concrete decision: analyze a deck, learn matchups, get card swaps, autofill decks, build clan war decks, preview upgrade impact, counter a target deck and review matches. The homepage uses interactive product previews with concrete metrics such as win rate, score, average elixir, cycle, consistency, confidence, F2P value and attack/defense balance.

Design quality:
- Clean dark UI with polished deck-card visuals and strong product storytelling.
- Feature modules feel close to app screens rather than static marketing blocks.
- Metrics are compact, scannable and tied to clear actions.

Dashboard structure:
- Deck-first workflow.
- Matchup and suggestion panels.
- Upgrade and personalized card-level sections.
- Match review cards with recent-game context.

Mobile UX:
- Strong card-grid content that can collapse naturally.
- The value proposition is easy to understand from stacked sections.

Search and onboarding:
- The product explains what the AI can do before asking users to commit.
- The onboarding promise is personal: card levels, arena and preferences.

Deck and CW analytics:
- Very strong deck analysis, counters, card swaps and clan war deck creation.
- CW is framed as a deck-building use case rather than a clan-management dashboard.

Monetization:
- Visible subscription model with Basic and Pro feature tiers.
- Pro features include deeper matchup analysis, duel deck generator, counter editing and clan war deck creator.

WarStats should not copy DeckAI's layout or language, but should borrow the product habit of turning raw metrics into decisions.

## CWStats Analysis

Source: https://cwstats.com/, https://cwstats.com/leaderboard/daily/global and https://cwstats.com/docs/getting-started

CWStats is the strongest Clan Wars reference in this comparison. It positions itself as the trusted source for Clan Wars and focuses on live leaderboards, clan/player tracking, spy tools, deck tools, records, race performance and Discord workflows.

Design quality:
- More utilitarian than DeckAI, but clear and focused.
- Strong information density for clan leaders.
- Tables, leaderboards and tool navigation are central.

Dashboard structure:
- Tools are organized around daily leaderboard, war leaderboard, spy and decks.
- The daily leaderboard exposes live rankings, region filters, league filters, page counts, search and saved states.
- Docs and Discord bot onboarding make the product feel operational, not just informational.

Mobile UX:
- Likely benefits from simple stacked tables and tool pages.
- Dense leaderboards need careful mobile treatment to avoid horizontal fatigue.

Player and clan search:
- Search is focused on clans and players with war context.
- Saved/default clan flows reduce repeated entry for regular users.

Clan War analytics:
- Very strong CW depth: leaderboards, races, records, performance, spy workflows and Discord management.
- Better suited to clan leadership workflows than general player dashboards.

Deck analysis:
- Deck tooling exists, but deck coaching is not the emotional center in the same way as DeckAI.

Monetization:
- Donation/support links are visible. The site also extends value through a Discord bot ecosystem.

WarStats should compete with CWStats on clarity, CW coverage and leadership insights while keeping a more premium, modern dashboard feel.

## What WarStats Should Adopt

- Decision-first metric cards: score, explanation, suggested action.
- Fast player/clan search from every major view.
- Strong CW-first navigation and copy.
- Dense tables with filtering/sorting, but wrapped in polished cards.
- Saved/favorite clan/player flows.
- API health and data-transparency states for production trust.
- War leader summaries: MVPs, low participation, consistency and recent form.
- Deck cards that show winrate, elixir, cycle, confidence/quality and role coverage.

## What WarStats Should Do Better

- Make API limitations visible and friendly instead of hiding failures.
- Avoid table-only pages by pairing tables with insight cards and charts.
- Use modern matte-black/neon-pink visual language without copying DeckAI or CWStats.
- Keep mobile dashboards card-first, with tables reserved for drill-down.
- Separate official, derived and unavailable data in every complex section.
- Provide a production health check for Vercel/IP issues.
- Keep SEO pages useful and original rather than doorway-style.

## Feature Gap List

- Historical snapshots for player and clan war trends.
- Real daily/weekly CW leaderboards beyond official location rankings.
- Spy/opponent scouting workflows.
- Saved default clan and Discord bot integrations.
- Upgrade-impact modeling and AI matchup predictions.
- Shareable image cards.
- Exportable clan reports.
- Admin-level proxy status panel.

## UI/UX Inspiration List

- DeckAI-style metric clusters: winrate, score, cycle, confidence and recommendation.
- DeckAI-style "what to improve" sections, rewritten for WarStats as action insights.
- CWStats-style leaderboard filters: region, league, search and saved views.
- CWStats-style operational nav: Leaderboards, Spy, Decks, Docs, Support.
- Card grids for decks, not generic text blocks.
- Compact score badges with transparent methodology.
- Mobile bottom nav focused on Search, Wars, Compare and Rankings.
- Health/status surface near API transparency.

## MVP / V1 / V2 Prioritization After DeckAI + CWStats

MVP:
- WarStats branding, production-safe API errors and health route.
- Player/clan lookup with fast search.
- CW score cards, war battle detection, recent form and deck performance.
- Clan contribution table with inactive/low-participation signals.
- Polished homepage with decision-focused preview cards.

V1:
- War leader dashboard inspired by CWStats: contribution rankings, timeline, MVPs and filters.
- Deck insight cards inspired by DeckAI: score, cycle, role coverage, quality and suggested action.
- Saved default player/clan, favorites and shareable URLs.
- API proxy deployment path and health UI page.
- Better empty states for partial API data.

V2:
- Historical snapshots and leaderboards.
- Opponent scouting / spy workflows.
- Discord bot or webhook integration.
- AI/heuristic upgrade impact and matchup modeling, clearly labeled.
- Premium reports and exports for clan leaders.
