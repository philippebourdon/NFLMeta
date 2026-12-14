import assert from 'node:assert/strict';
import test from 'node:test';
import { NFLMetaClient } from '../dist/index.js';

test('game injury and scoring helpers preserve outcomes, unknowns and metadata', async () => {
  const requested = [];
  const injury = { athlete_id: '123', observed_state: 'questionable_to_return', state: 'returned',
    confirmed_outcome: 'returned', reported_at: '2026-10-18T18:00:00Z', provisional: false };
  const scoring = { game_id: 22850, status: 'final', players: [{ player_id: null, stats: {},
    stat_verification: { st_td: { status: 'unknown', source: null } } }],
    scoring_readiness_scopes: { special_teams_touchdowns: { status: 'pending', unverified_player_count: 1 } } };
  const client = new NFLMetaClient({ apiKey: 'test', fetch: async (input, init) => {
    const url = new URL(String(input)); requested.push(url.pathname);
    assert.equal(new Headers(init.headers).get('X-NFLMeta-Key'), 'test');
    return new Response(JSON.stringify({ data: url.pathname.endsWith('/injuries') ? [injury] : scoring,
      meta: { returned: 1, future_field: null } }), {
      headers: { 'Content-Type': 'application/json', 'X-NFLMeta-Response-Rows': '1' },
    });
  } });
  const injuries = await client.games.injuries(22850);
  assert.deepEqual(injuries.data, [injury]);
  assert.equal(injuries.headers.get('X-NFLMeta-Response-Rows'), '1');
  assert.deepEqual((await client.games.livePlayerStats(22850)).data, scoring);
  assert.deepEqual(requested, ['/api/v1/games/22850/injuries', '/api/v1/games/22850/live-player-stats']);
});

test('participant helper preserves partial coverage, nullable identity and pagination', async () => {
  let url;
  const payload = { data: [{ participant_row_key: 'pgp_v1_stable', player_id: null,
    player_key: null, identity_status: 'unresolved', rec_yds: null }],
    meta: { total: 2, returned: 1, has_more: true, coverage_status: 'partial',
      pending_game_ids: [22851], participation_verification: { status: 'not_fully_checked' } } };
  const client = new NFLMetaClient({ fetch: async input => {
    url = new URL(String(input)); return new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } });
  } });
  const result = await client.stats.players.gameParticipants({ season_year: 2026, week: 6,
    position: 'WR', limit: 1, offset: 1 });
  assert.equal(url.pathname, '/api/v1/stats/players/games/participants');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    season_year: '2026', week: '6', position: 'WR', limit: '1', offset: '1',
  });
  assert.deepEqual(result.data, payload.data);
  assert.deepEqual(result.meta, payload.meta);
});

test('live team totals retain zero, unknown and revision', async () => {
  const body = {data:[{stats:{touchdowns:0,interceptions_thrown:null}}],meta:{revision:'abc',provisional:true}};
  const client = new NFLMetaClient({apiKey:'test',fetch:async input=>{
    assert.equal(new URL(String(input)).pathname,'/api/v1/games/22974/live-team-stats');
    return Response.json(body);
  }});
  const result = await client.games.liveTeamStats(22974);
  assert.deepEqual(result.data,body.data);
  assert.deepEqual(result.meta,body.meta);
});

test('playoff status uses the requested week and preserves uncertainty', async () => {
  const client = new NFLMetaClient({apiKey:'test',fetch:async input=>{
    const url=new URL(String(input));
    assert.equal(url.pathname,'/api/v1/playoffs/status');
    assert.equal(url.searchParams.get('week'),'13');
    return Response.json({data:[{eliminated:null}],meta:{official:false}});
  }});
  assert.equal((await client.playoffs.status({week:13})).data[0].eliminated,null);
});

test('reserve history filters transactions before paging', async () => {
  const client = new NFLMetaClient({ apiKey: 'test', fetch: async input => {
    const url = new URL(String(input));
    assert.equal(url.pathname, '/api/v1/transactions');
    assert.equal(url.searchParams.get('reserve_only'), 'true');
    assert.equal(url.searchParams.get('days'), '7');
    return Response.json({data: []});
  }});
  await client.injuries.reserveChanges({days: 7});
});
