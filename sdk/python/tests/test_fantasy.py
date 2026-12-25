import json
import re
import unittest
from urllib.parse import urlsplit, parse_qs
from nflmeta import NFLMetaClient
from nflmeta.client import TransportResponse


class Fantasy(unittest.TestCase):
    def test_contract(self):
        def transport(url, headers, timeout, *, method='GET', data=None):
            self.last = (urlsplit(url), method, data)
            self.assertEqual(headers['X-NFLMeta-Key'], 'fixture')
            return TransportResponse(200, {'x-nflmeta-response-rows': '212'}, {'data': []})

        client = NFLMetaClient(api_key='fixture', transport=transport)
        methods = [getattr(client.fantasy, k) for k in dir(client.fantasy) if not k.startswith('_') and callable(getattr(client.fantasy,k))]
        self.assertEqual(len(methods), 78)
        for fn in methods:
            method, path = fn.__doc__.split()[-2:]
            args = [1] * path.count('{')
            if method != 'GET':
                args.append({'version': 1})
            kwargs = {'query': {'cursor':'a+b'}} if 'query' in fn.__code__.co_varnames else {}
            if fn.__name__ == "replay":
                kwargs["id"] = args.pop()
            result = fn(*args, **kwargs)
            target, verb, data = self.last
            self.assertEqual(method, verb)
            self.assertEqual(target.path, re.sub(r'\{\w+\}', '1', path))
            if method != 'GET':
                self.assertEqual(json.loads(data), {'version': 1})
            if kwargs:
                self.assertEqual(parse_qs(target.query), {'cursor': ['a+b']})
            self.assertEqual(result.rate_limit.response_rows, 212)
        with self.assertRaises(ValueError):
            client.fantasy.team('..', 0)

    def test_replay(self):
        paths = []
        def transport(url, headers, timeout):
            paths.append(urlsplit(url).path)
            return TransportResponse(200, {}, {'data': {}})
        client = NFLMetaClient(api_key='fixture', transport=transport)
        client.fantasy.replay({'sequence': 35})
        client.fantasy.replay({'sequence': 35}, id=469)
        self.assertEqual(paths, ['/api/v1/replays/21809', '/api/v1/replays/469'])
