import test from 'node:test';
import assert from 'node:assert/strict';
import { NFLMetaClient } from '../dist/index.js';
const operations = [
  ["snap_counts","GET","/api/v1/fantasy/snap-counts","season",false],
  ["adp","GET","/api/v1/fantasy/adp","season",false],
  ["win_probability","GET","/api/v1/games/{id}/win-probability","",false],
  ["head_to_head","GET","/api/v1/analytics/head-to-head","team",false],
  ["player_splits","GET","/api/v1/analytics/player-splits","team",false],
  ["situational","GET","/api/v1/analytics/situational","team",false],
  ["team_splits","GET","/api/v1/analytics/team-splits","team",false],
  ["trends","GET","/api/v1/analytics/trends","team",false],
  ["scores","GET","/api/v1/fantasy-scores","season",false],
  ["consistency","GET","/api/v1/fantasy-insights/consistency","season",false],
  ["points_allowed","GET","/api/v1/fantasy-insights/points-allowed","season",false],
  ["schedule","GET","/api/v1/fantasy-insights/schedule","season",false],
  ["usage","GET","/api/v1/fantasy-insights/usage","season",false],
  ["red_zone","GET","/api/v1/fantasy-insights/red-zone","season",false],
  ["projections","GET","/api/v1/fantasy-insights/projections","season",false],
  ["start_sit","GET","/api/v1/fantasy-insights/start-sit","a",false],
  ["injury_impact","GET","/api/v1/fantasy-insights/injury-impact","team",false],
  ["game_day","GET","/api/v1/game-day-feed","game_ids",false],
  ["player_changes","GET","/api/v1/games/{id}/live-player-stat-changes","player_ids",false],
  ["replacements","GET","/api/v1/injuries/replacements","format",false],
  ["player_replacements","GET","/api/v1/injuries/replacements/{player_key}","format",false],
  ["team_replacements","GET","/api/v1/injuries/replacements/teams/{abbr}","format",false],
  ["prediction_game","GET","/api/v1/predictions/games/{id}","",false],
  ["prediction_week","GET","/api/v1/predictions/weekly","season",false],
  ["prediction_player","GET","/api/v1/predictions/players/{id}","game_id",false],
  ["prediction_impact","GET","/api/v1/predictions/impact/{id}","",false],
  ["prediction_scenario","GET","/api/v1/predictions/scenarios/{id}","neutral",false],
  ["prediction_history","GET","/api/v1/predictions/history","season",false],
  ["prediction_accuracy","GET","/api/v1/predictions/accuracy","season",false],
  ["prediction_compare","GET","/api/v1/predictions/compare","game_id",false],
  ["weather_game","GET","/api/v1/weather/games/{id}","",false],
  ["weather_player","GET","/api/v1/weather/players/{id}/splits","condition",false],
  ["weather_team","GET","/api/v1/weather/teams/{abbr}/splits","condition",false],
  ["weather_league","GET","/api/v1/weather/league/trends","condition",false],
  ["weather_fantasy","GET","/api/v1/weather/fantasy/impact","condition",false],
  ["time_machine","GET","/api/v1/timemachine/teams/{abbr}","as_of",false],
  ["replay","GET","/api/v1/replays/{id}","sequence",false],
  ["profiles","GET","/api/v1/fantasy/profiles","",false],
  ["profile","GET","/api/v1/fantasy/profiles/{id}","",false],
  ["create_profile","POST","/api/v1/fantasy/profiles","",true],
  ["update_profile","PATCH","/api/v1/fantasy/profiles/{id}","",true],
  ["delete_profile","DELETE","/api/v1/fantasy/profiles/{id}","",true],
  ["calculate","POST","/api/v1/fantasy/calculate","",true],
  ["trade","POST","/api/v1/fantasy/trade","",true],
  ["draft","POST","/api/v1/fantasy/draft","",true],
  ["waivers","POST","/api/v1/fantasy/waivers","",true],
  ["dynasty","POST","/api/v1/fantasy/dynasty","",true],
  ["dfs","POST","/api/v1/fantasy/dfs","",true],
  ["leagues","GET","/api/v1/fantasy/leagues","",false],
  ["league","GET","/api/v1/fantasy/leagues/{id}","",false],
  ["create_league","POST","/api/v1/fantasy/leagues","",true],
  ["update_league","PATCH","/api/v1/fantasy/leagues/{id}","",true],
  ["delete_league","DELETE","/api/v1/fantasy/leagues/{id}","",true],
  ["league_standings","GET","/api/v1/fantasy/leagues/{id}/standings","week",false],
  ["league_matchups","GET","/api/v1/fantasy/leagues/{id}/matchups","week",false],
  ["league_projections","GET","/api/v1/fantasy/leagues/{id}/projections","week",false],
  ["league_power","GET","/api/v1/fantasy/leagues/{id}/power","week",false],
  ["league_coaching","GET","/api/v1/fantasy/leagues/{id}/coaching","week",false],
  ["league_odds","GET","/api/v1/fantasy/leagues/{id}/odds","week",false],
  ["league_corrections","GET","/api/v1/fantasy/leagues/{id}/corrections","cursor",false],
  ["league_teams","GET","/api/v1/fantasy/leagues/{id}/teams","week",false],
  ["team","GET","/api/v1/fantasy/leagues/{id}/teams/{team}","week",false],
  ["roster","GET","/api/v1/fantasy/leagues/{id}/teams/{team}/roster","week",false],
  ["lineup","GET","/api/v1/fantasy/leagues/{id}/teams/{team}/lineups/{week}","through",false],
  ["add_team","POST","/api/v1/fantasy/leagues/{id}/teams","",true],
  ["rename_team","PATCH","/api/v1/fantasy/leagues/{id}/teams/{team}","",true],
  ["replace_roster","PUT","/api/v1/fantasy/leagues/{id}/teams/{team}/roster","week",true],
  ["set_lineup","PUT","/api/v1/fantasy/leagues/{id}/teams/{team}/lineups/{week}","",true],
  ["webhooks","GET","/api/v1/webhooks","",false],
  ["webhook","GET","/api/v1/webhooks/{id}","",false],
  ["deliveries","GET","/api/v1/webhooks/{id}/deliveries","state",false],
  ["create_webhook","POST","/api/v1/webhooks","",true],
  ["update_webhook","PATCH","/api/v1/webhooks/{id}","",true],
  ["delete_webhook","DELETE","/api/v1/webhooks/{id}","",true],
  ["retry_delivery","POST","/api/v1/webhooks/{id}/deliveries/{delivery_id}/retry","",true],
  ["rotate_secret","POST","/api/v1/webhooks/{id}/rotate-secret","",true],
  ["test_webhook","POST","/api/v1/webhooks/{id}/test","",true],
  ["verify_webhook","POST","/api/v1/webhooks/{id}/verify","",true],
].map(([name, method, path, queryKey, hasBody]) => ({
  name, method, path, params: path.match(/\{\w+\}/g) ?? [],
  query: queryKey ? [{name: queryKey}] : [], body: hasBody ? [1] : [], sample: {test: true},
}));

test('all fantasy helpers forward credentials, paths, query, JSON and row accounting', async () => {
  let last;
  const client = new NFLMetaClient({apiKey:'fixture',fetch:async(url,init)=>{
    last = {url,init};
    return Response.json({data:[]},{headers:{'X-NFLMeta-Response-Rows':'212'}});
  }});
  for (const op of operations) {
    const name=op.name.replace(/_([a-z])/g,(_,c)=>c.toUpperCase());
    const args=op.params.map(()=>1);
    if(op.body.length) args.push(op.sample);
    if(op.query.length) args.push({[op.query[0].name]:'a+b'});
    if(op.name==="replay") args.reverse();
    const result=await client.fantasy[name](...args);
    assert.equal(last.url.pathname,op.path.replace(/\{\w+\}/g,'1'));
    assert.equal(last.init.method,op.method);
    assert.equal(last.init.headers.get('X-NFLMeta-Key'),'fixture');
    if(op.body.length) assert.deepEqual(JSON.parse(last.init.body),op.sample);
    if(op.query.length) assert.equal(last.url.searchParams.get(op.query[0].name),'a+b');
    assert.equal(result.rateLimit.responseRows,212);
  }
  assert.throws(()=>client.fantasy.team('..',0));
});

test('replay keeps the query-first argument and defaults to Super Bowl XLIII', async () => {
  const paths = [];
  const client = new NFLMetaClient({apiKey:'fixture', fetch:async url=>{
    paths.push(url.pathname+url.search);
    return Response.json({data:{}});
  }});
  await client.fantasy.replay({sequence:35});
  await client.fantasy.replay({elapsed_ms:5000}, 469);
  assert.deepEqual(paths,['/api/v1/replays/21809?sequence=35','/api/v1/replays/469?elapsed_ms=5000']);
});
