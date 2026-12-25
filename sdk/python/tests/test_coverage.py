import unittest
from urllib.parse import parse_qs, urlsplit

from nflmeta import NFLMetaClient, NFLMetaError
from nflmeta.client import TransportResponse

CASES = [
    ["assets", "team_logos", [], "/api/v1/assets/team-logos", "L"],
    ["assets", "team_logo", ["PIT"], "/api/v1/assets/team-logos/PIT", "R"],
    ["assets", "team_wordmarks", [], "/api/v1/assets/team-wordmarks", "L"],
    ["assets", "team_wordmark", ["PIT"], "/api/v1/assets/team-wordmarks/PIT", "R"],
    ["reference", "draft_picks", [], "/api/v1/draft-picks", "L"],
    ["games", "availability", [22974], "/api/v1/games/22974/availability", "L"],
    ["games", "weather", [22974], "/api/v1/games/22974/weather", "R"],
    ["history", "coverage", [], "/api/v1/historical/coverage", "R"],
    ["history", "games", [], "/api/v1/historical/games", "L"],
    ["history", "game", [22974], "/api/v1/historical/games/22974", "R"],
    ["reference", "nfl_top_100", [], "/api/v1/nfl-top-100", "L"],
    ["players", "cross_references", [], "/api/v1/players/cross-references", "L"],
    ["players", "jersey_history", ["A/B #7"], "/api/v1/players/A%2FB%20%237/jersey-history", "L"],
    ["players", "transactions", ["A/B #7"], "/api/v1/players/A%2FB%20%237/transactions", "L"],
    ["all_star_games", "pro_bowl", [2025], "/api/v1/pro-bowls/2025", "R"],
    ["seasons", "broadcast_rights", [2025], "/api/v1/season/2025/broadcast-rights", "R"],
    ["seasons", "power_rankings", [2025], "/api/v1/season/2025/power-rankings", "L"],
    ["seasons", "detailed_summary", [2025], "/api/v1/season/2025/summary", "R"],
    ["teams", "history", ["PIT"], "/api/v1/teams/PIT/history", "R"],
    ["teams", "history_field", ["PIT", "logos"], "/api/v1/teams/PIT/history/logos", "F"],
    ["teams", "transactions", ["PIT"], "/api/v1/teams/PIT/transactions", "L"],
    ["seasons", "summary", [2025], "/api/v1/season/2025", "R"],
]


class CoverageTests(unittest.TestCase):
    def test_named_reads(self):
        for resource, name, args, path, kind in CASES:
            with self.subTest(resource=resource, method=name):
                record = {"id": 123, "future_field": None}
                data = [record, record] if kind == "L" else record
                if kind == "F":
                    data = {"field": "logos", "value": None}
                rows = len(data) if isinstance(data, list) else 1
                meta = {"next_offset": 2, "has_more": True}
                requests = []

                def transport(url, headers, timeout):
                    requests.append((urlsplit(url), headers))
                    return TransportResponse(status=200, headers={"X-NFLMeta-Response-Rows": str(rows)},
                                             payload={"data": data, "meta": meta})

                client = NFLMetaClient(api_key="fixture", transport=transport)
                query = {} if name == "summary" else {"limit": 2, "offset": 0}
                result = getattr(getattr(client, resource), name)(*args, **query)
                self.assertEqual(len(requests), 1)
                url, headers = requests[0]
                self.assertEqual(headers["X-NFLMeta-Key"], "fixture")
                self.assertEqual(url.path, path)
                self.assertEqual(parse_qs(url.query), {k: [str(v)] for k, v in query.items()})
                self.assertEqual(result.data, data)
                self.assertEqual(result.meta, meta)
                self.assertEqual(result.rate_limit.response_rows, rows)

    def test_weather_errors(self):
        for status, code in [(403, "plan_required"), (404, "not_found"), (429, "rate_limited")]:
            with self.subTest(status=status):
                def transport(url, headers, timeout):
                    return TransportResponse(status=status, headers={},
                                             payload={"error": {"code": code, "message": "Fixture"}})

                client = NFLMetaClient(api_key="fixture", transport=transport)
                with self.assertRaises(NFLMetaError) as caught:
                    client.games.weather(22974)
                self.assertEqual(caught.exception.status, status)
                self.assertEqual(caught.exception.code, code)
