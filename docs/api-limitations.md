# API Limitations

Research date: 2026-06-15

The official Clash Royale API is available at `https://api.clashroyale.com/v1` and requires a server-side Bearer token. Token setup is handled at https://developer.clashroyale.com/.

Endpoint map reference: https://pypi.org/project/pyroyale/

## Available Stats

Player endpoint:
- Name, tag, level, trophies, best trophies.
- Wins, losses, battle count, three-crown wins.
- Challenge cards won and tournament cards won.
- Donations and donations received.
- Arena, clan summary, current deck and favourite card where available.
- Cards, badges, achievements and league stats where available.

Player battlelog:
- Recent battle entries only.
- Battle type, battle time, arena, game mode.
- Team and opponent names/tags, crowns, starting trophies, clans and cards where available.

Clan endpoints:
- Clan overview, description, type, location, score, war trophies, donations and member count.
- Member list with role, trophies, rank and donations.

Clan war / river race endpoints:
- Current river race.
- River race log.
- Clan war log.
- Participants, fame, repair points, boat attacks and decks used where returned by the API.

Cards and locations:
- List of available cards.
- Locations and location-based player, clan and clan-war rankings.

## Stats Only Derivable From Battlelog

- Recent battle winrate.
- Recent war battle count by detecting types such as river race, duel and boat battle.
- Recent war winrate.
- Average crowns in recent war battles.
- Deck usage frequency in recent battles.
- Deck winrate from recent sample.
- Deck archetype and role heuristics.
- War Impact Score, CW Reliability, Participation Index and Deck Diversity.

These are not official Supercell metrics and are labeled as derived.

## Stats Not Reliably Available

- Complete player lifetime battle history.
- Complete player lifetime clan war history before tracking starts.
- Full long-term deck performance without historical storage.
- Exact matchup quality across all modes when level fields are missing.
- Replay links if not returned in the battlelog.
- Private account data, hidden profile data or account ownership.

## Stats Requiring Historical Tracking After Launch

- Trophy history.
- Clan trophy history.
- Member join/leave history.
- Long-term war participation and consistency.
- Long-term clan health score.
- War predictions and trend forecasts.
- Monthly deck performance reports.

## Rate Limits And Caching

The API can return `429 Too Many Requests` when requests exceed token limits. The app handles 429/500/503 with retry and backoff, then caches endpoint bundles:

- Player overview: 60 seconds.
- Battlelog: 60 seconds.
- Clan overview: 90 seconds.
- River race and war logs: 3 minutes.
- Cards and locations: long cache.
- Rankings: 15 minutes.

Use Redis-compatible cache in production when possible. The app currently supports Upstash Redis REST and falls back to in-memory cache locally.
