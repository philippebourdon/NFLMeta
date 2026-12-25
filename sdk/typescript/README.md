# NFLMeta NFL API · TypeScript and JavaScript

Build a live scoreboard, follow play-by-play or look up player stats from your backend. NFLMeta is a hosted NFL REST API that returns JSON. This repository contains the official Python and TypeScript clients.

[Try sample responses without signing up](https://nflmeta.org/demo) · [API documentation](https://nflmeta.org/api-docs) · [Quickstart](https://nflmeta.org/api-docs/quickstart) · [Pricing](https://nflmeta.org/pricing)

[Create an account](https://nflmeta.org/register) and set `NFLMETA_API_KEY` in your server environment. Keep it out of browser code, mobile apps and version control. Verify your email to get a Free API key. No credit card required. Personal projects can use Free. Commercial apps require an eligible paid plan.

Look up a completed game by ID. Replace the ID with one from the games endpoint to follow your own matchup.

```sh
curl --fail -H "X-NFLMeta-Key: $NFLMETA_API_KEY" https://nflmeta.org/api/v1/games/11565
```

Install with `npm install @nflmeta/sdk`.

```ts
import { NFLMetaClient } from "@nflmeta/sdk";

const client = new NFLMetaClient({ apiKey: process.env.NFLMETA_API_KEY });
const { data } = await client.games.get(11565);
console.log(data.away_score, data.home_score);
```

## Build with the API

| App | First request |
| --- | --- |
| Live scoreboard | `GET /api/v1/live-scores` |
| Game detail | `GET /api/v1/games/{id}` |
| Starting quarterbacks | `GET /api/v1/games/{id}/starting-quarterbacks` |
| Pregame availability | `GET /api/v1/games/{id}/inactives` |

Check the [SDK guide](https://nflmeta.org/api-docs/sdk) for method details and [usage calculator](https://nflmeta.org/nfl-api-calculator) for polling costs. Treat a missing statistic as unknown. Live results can change.

## Look up practice squad elevations

```ts
import { NFLMetaClient, type PlayerTransaction } from '@nflmeta/sdk';

const client = new NFLMetaClient({ apiKey: process.env.NFLMETA_API_KEY });
const result = await client.get<PlayerTransaction[]>('/api/v1/transactions', {
  query: { season: 2026, type: 'elevated_from_practice_squad', limit: 20 },
});
```

## 0.14.0 · 21 additional read methods

TypeScript users should recompile after upgrading and remove references to retired metadata fields and types.

Pass filters in the optional final query object. Use unescaped path values. These calls use your existing plan and quotas. Each call returns one response. Follow pagination metadata for additional pages.

```typescript
const page = await client.history.games({ season: 2025, team: "PIT", limit: 10 });
// Requires Builder or higher
const weather = await client.games.weather(22974);
```

The existing `seasons.summary(year)` still calls `/api/v1/season/{year}`. The detailed summary has its own method. Team assets return JSON with image URLs.

| Method | GET path |
|---|---|
| `client.assets.teamLogos()` | `/api/v1/assets/team-logos` |
| `client.assets.teamLogo(abbr)` | `/api/v1/assets/team-logos/{abbr}` |
| `client.assets.teamWordmarks()` | `/api/v1/assets/team-wordmarks` |
| `client.assets.teamWordmark(abbr)` | `/api/v1/assets/team-wordmarks/{abbr}` |
| `client.reference.draftPicks()` | `/api/v1/draft-picks` |
| `client.games.availability(gameId)` | `/api/v1/games/{id}/availability` |
| `client.games.weather(gameId)` | `/api/v1/games/{id}/weather` |
| `client.history.coverage()` | `/api/v1/historical/coverage` |
| `client.history.games()` | `/api/v1/historical/games` |
| `client.history.game(gameId)` | `/api/v1/historical/games/{id}` |
| `client.reference.nflTop100()` | `/api/v1/nfl-top-100` |
| `client.players.crossReferences()` | `/api/v1/players/cross-references` |
| `client.players.jerseyHistory(playerKey)` | `/api/v1/players/{player_key}/jersey-history` |
| `client.players.transactions(playerKey)` | `/api/v1/players/{player_key}/transactions` |
| `client.allStarGames.proBowl(seasonYear)` | `/api/v1/pro-bowls/{season_year}` |
| `client.seasons.broadcastRights(year)` | `/api/v1/season/{year}/broadcast-rights` |
| `client.seasons.powerRankings(year)` | `/api/v1/season/{year}/power-rankings` |
| `client.seasons.detailedSummary(year)` | `/api/v1/season/{year}/summary` |
| `client.teams.history(abbr)` | `/api/v1/teams/{abbr}/history` |
| `client.teams.historyField(abbr, field)` | `/api/v1/teams/{abbr}/history/{field}` |
| `client.teams.transactions(abbr)` | `/api/v1/teams/{abbr}/transactions` |
