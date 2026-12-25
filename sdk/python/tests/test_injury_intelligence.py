from urllib.parse import urlsplit
import unittest
from nflmeta import NFLMetaClient
from nflmeta.client import TransportResponse


class InjuryIntelligence(unittest.TestCase):
    def test_key_and_cursor(self):
        requests = []

        def transport(url, headers, timeout):
            target = urlsplit(url)
            requests.append(target.path + "?" + target.query)
            self.assertEqual(headers["X-NFLMeta-Key"], "fixture")
            return TransportResponse(status=200, headers={}, payload={
                "data": [], "meta": {"next_cursor": "a+b/="}})

        client = NFLMetaClient(api_key="fixture", transport=transport)
        client.injuries.updates(provisional=False)
        client.injuries.player_update("sample-key")
        client.injuries.incidents(team="BUF")
        baseline = client.injuries.developments(start="latest")
        client.injuries.developments(cursor=baseline.meta["next_cursor"])
        self.assertEqual(requests, [
            "/api/v1/injury-updates?provisional=false", "/api/v1/players/sample-key/injury-update?",
            "/api/v1/injury-update-incidents?team=BUF", "/api/v1/injury-update-developments?start=latest",
            "/api/v1/injury-update-developments?cursor=a%2Bb%2F%3D"])
