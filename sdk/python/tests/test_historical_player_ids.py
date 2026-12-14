import unittest
from urllib.parse import urlsplit
from nflmeta import NFLMetaClient
from nflmeta.client import TransportResponse
class HistoricalPlayerIds(unittest.TestCase):
    def test_stats_preserves_ids_and_exceptions(self):
        data={'boxscore':{'player_offense':[{'player_id':5122,'player_key':'gabe-davis','identity_status':'matched'},{'player_id':None,'player_key':None,'identity_status':'ambiguous'}]},'advanced':None}
        def transport(url,headers,timeout):
            self.assertEqual(urlsplit(url).path,'/api/v1/games/100/stats')
            return TransportResponse(status=200,headers={},payload={'data':data})
        self.assertEqual(NFLMetaClient(transport=transport).games.stats(100).data,data)
