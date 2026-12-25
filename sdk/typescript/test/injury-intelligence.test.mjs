import assert from 'node:assert/strict';
import test from 'node:test';
import { NFLMetaClient } from '../dist/index.js';

test('Injury Intelligence forwards only the supplied key and preserves the opaque cursor', async () => {
  const requests = [];
  const client = new NFLMetaClient({ apiKey: 'fixture', fetch: async (input, init) => {
    const url = new URL(String(input));
    requests.push(url.pathname + url.search);
    assert.equal(new Headers(init.headers).get('X-NFLMeta-Key'), 'fixture');
    return Response.json({ data: [], meta: { next_cursor: 'a+b/=' } });
  } });
  await client.injuries.updates({ provisional: false });
  await client.injuries.playerUpdate('sample-key');
  await client.injuries.incidents({ team: 'BUF' });
  const baseline = await client.injuries.developments({ start: 'latest' });
  await client.injuries.developments({ cursor: baseline.meta.next_cursor });
  assert.deepEqual(requests, [
    '/api/v1/injury-updates?provisional=false', '/api/v1/players/sample-key/injury-update',
    '/api/v1/injury-update-incidents?team=BUF', '/api/v1/injury-update-developments?start=latest',
    '/api/v1/injury-update-developments?cursor=a%2Bb%2F%3D',
  ]);
});
