# NFLMeta NFL API · Python

Build a live scoreboard, follow play-by-play or look up player stats from your backend. NFLMeta is a hosted NFL REST API that returns JSON. This repository contains the official Python and TypeScript clients.

[Try sample responses without signing up](https://nflmeta.org/demo) · [API documentation](https://nflmeta.org/api-docs) · [Quickstart](https://nflmeta.org/api-docs/quickstart) · [Pricing](https://nflmeta.org/pricing)

[Create an account](https://nflmeta.org/register) and set `NFLMETA_API_KEY` in your server environment. Keep it out of browser code, mobile apps and version control. Verify your email to get a Free API key. No credit card required. Personal projects can use Free. Commercial apps require an eligible paid plan.

Look up a completed game by ID. Replace the ID with one from the games endpoint to follow your own matchup.

```sh
curl --fail -H "X-NFLMeta-Key: $NFLMETA_API_KEY" https://nflmeta.org/api/v1/games/11565
```

Install with `python -m pip install nflmeta`.

```python
import os
from nflmeta import NFLMetaClient

client = NFLMetaClient(api_key=os.environ["NFLMETA_API_KEY"])
game = client.games.get(11565).data
print(game["away_score"], game["home_score"])
```

## Build with the API

| App | First request |
| --- | --- |
| Live scoreboard | `GET /api/v1/live-scores` |
| Game detail | `GET /api/v1/games/{id}` |
| Starting quarterbacks | `GET /api/v1/games/{id}/starting-quarterbacks` |
| Pregame availability | `GET /api/v1/games/{id}/inactives` |

Check the [SDK guide](https://nflmeta.org/api-docs/sdk) for method details and [usage calculator](https://nflmeta.org/nfl-api-calculator) for polling costs. Treat a missing statistic as unknown. Live results can change.
