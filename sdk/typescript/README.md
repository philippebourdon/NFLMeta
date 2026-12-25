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
