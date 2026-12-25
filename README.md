# NFL API for apps · NFLMeta

Build a live scoreboard, follow play-by-play or look up player stats from your backend. NFLMeta is a hosted NFL REST API that returns JSON. This repository contains the official Python and TypeScript clients.

[Try sample responses without signing up](https://nflmeta.org/demo) · [API documentation](https://nflmeta.org/api-docs) · [Quickstart](https://nflmeta.org/api-docs/quickstart) · [Pricing](https://nflmeta.org/pricing)

## Make your first request

[Create an account](https://nflmeta.org/register) and set `NFLMETA_API_KEY` in your server environment. Keep it out of browser code, mobile apps and version control. Verify your email to get a Free API key. No credit card required. Personal projects can use Free. Commercial apps require an eligible paid plan.

Look up a completed game by ID. Replace the ID with one from the games endpoint to follow your own matchup.

```sh
curl --fail -H "X-NFLMeta-Key: $NFLMETA_API_KEY" https://nflmeta.org/api/v1/games/11565
```

### Python

Install with `python -m pip install nflmeta`.

```python
import os
from nflmeta import NFLMetaClient

client = NFLMetaClient(api_key=os.environ["NFLMETA_API_KEY"])
game = client.games.get(11565).data
print(game["away_score"], game["home_score"])
```

### TypeScript and Node.js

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

## New in 0.14.0

Both clients add 21 methods for game availability, draft picks, historical games, team records and more. Game weather requires Builder or higher. See the [Python method list](sdk/python/README.md) or [TypeScript method list](sdk/typescript/README.md). TypeScript users should recompile and remove references to retired metadata fields and types.

## Release and testing

The client runtime corresponds to version 0.14.0 on [PyPI](https://pypi.org/project/nflmeta/0.14.0/) and [npm](https://www.npmjs.com/package/@nflmeta/sdk/v/0.14.0). This reference shows a subset of response metadata. Install the published packages for versioned builds.

Run these commands at the repository root with Node.js and Python 3.10 or later. The tests use synthetic responses and require no account.

```sh
npm install
npm test
PYTHONPATH=sdk/python/src python3 -m unittest discover -s sdk/python/tests
```

The [MIT license](sdk/LICENSE) covers the SDK code. API access and use of the data are subject to the [NFLMeta terms](https://nflmeta.org/terms).
