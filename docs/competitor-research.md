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

| Feature | RoyaleAPI | Stats Royale | Deck Shop | Pixel Crux | WarPulse target |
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

## How WarPulse Improves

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
