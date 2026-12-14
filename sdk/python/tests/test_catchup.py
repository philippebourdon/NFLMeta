import unittest
from urllib.parse import parse_qs, urlsplit

from nflmeta import NFLMetaClient
from nflmeta.client import TransportResponse


class CatchupTests(unittest.TestCase):
    def test_reserve_changes(self):
        def transport(url, headers, timeout):
            self.assertEqual(urlsplit(url).path, "/api/v1/transactions")
            self.assertEqual(parse_qs(urlsplit(url).query), {"days": ["7"], "reserve_only": ["true"]})
            return TransportResponse(status=200, headers={}, payload={"data": []})
        NFLMetaClient(api_key="test", transport=transport).injuries.reserve_changes(days=7)

    def test_playoff_status(self):
        def transport(url, headers, timeout):
            self.assertEqual(urlsplit(url).path, "/api/v1/playoffs/status")
            self.assertEqual(parse_qs(urlsplit(url).query), {"week": ["13"], "team": ["ARI"]})
            return TransportResponse(status=200, headers={}, payload={"data": [{"eliminated": None}]})
        response = NFLMetaClient(api_key="test", transport=transport).playoffs.status(week=13, team="ARI")
        self.assertIsNone(response.data[0]["eliminated"])

    def test_live_team_totals(self):
        def transport(url, headers, timeout):
            self.assertEqual(urlsplit(url).path, "/api/v1/games/22974/live-team-stats")
            return TransportResponse(status=200, headers={}, payload={
                "data": [{"stats": {"touchdowns": 0, "interceptions_thrown": None}}],
                "meta": {"revision": "abc"}})
        result = NFLMetaClient(api_key="test", transport=transport).games.live_team_stats(22974)
        self.assertEqual(result.data[0]["stats"], {"touchdowns": 0, "interceptions_thrown": None})
        self.assertEqual(result.meta["revision"], "abc")

    def test_game_outcomes_and_scoring_keep_unknown_facts(self):
        requested = []
        injury = {"state": "returned", "observed_state": "questionable_to_return",
                  "confirmed_outcome": "returned", "reported_at": "2026-10-18T18:00:00Z"}
        scoring = {"status": "final", "players": [{"player_id": None, "stats": {}}],
                   "scoring_readiness_scopes": {"special_teams_touchdowns": {"status": "pending"}}}

        def transport(url, headers, timeout):
            requested.append(urlsplit(url).path)
            data = [injury] if url.endswith("/injuries") else scoring
            return TransportResponse(status=200, headers={"X-NFLMeta-Response-Rows": "1"},
                                     payload={"data": data, "meta": {"returned": 1}})

        client = NFLMetaClient(api_key="test", transport=transport)
        self.assertEqual(client.games.injuries(22850).data, [injury])
        self.assertEqual(client.games.live_player_stats(22850).data, scoring)
        self.assertEqual(requested, ["/api/v1/games/22850/injuries", "/api/v1/games/22850/live-player-stats"])

    def test_participants_preserve_partial_coverage_and_pagination(self):
        requested = []
        payload = {"data": [{"participant_row_key": "pgp_v1_stable", "player_id": None,
                             "identity_status": "unresolved", "rec_yds": None}],
                   "meta": {"has_more": True, "coverage_status": "partial", "pending_game_ids": [22851]}}

        def transport(url, headers, timeout):
            requested.append(url)
            return TransportResponse(status=200, headers={}, payload=payload)

        client = NFLMetaClient(transport=transport)
        result = client.stats.players.game_participants(season_year=2026, week=6, position="WR", limit=1, offset=1)
        self.assertEqual(urlsplit(requested[0]).path, "/api/v1/stats/players/games/participants")
        self.assertEqual(parse_qs(urlsplit(requested[0]).query), {
            "season_year": ["2026"], "week": ["6"], "position": ["WR"], "limit": ["1"], "offset": ["1"]})
        self.assertEqual(result.data, payload["data"])
        self.assertEqual(result.meta, payload["meta"])
