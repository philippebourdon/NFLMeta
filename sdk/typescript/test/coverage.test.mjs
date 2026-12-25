import assert from "node:assert/strict";
import test from "node:test";
import { NFLMetaClient, NFLMetaError } from "../dist/index.js";

const cases = [
    ["assets", "teamLogos", [], "/api/v1/assets/team-logos", "L"],
    ["assets", "teamLogo", ["PIT"], "/api/v1/assets/team-logos/PIT", "R"],
    ["assets", "teamWordmarks", [], "/api/v1/assets/team-wordmarks", "L"],
    ["assets", "teamWordmark", ["PIT"], "/api/v1/assets/team-wordmarks/PIT", "R"],
    ["reference", "draftPicks", [], "/api/v1/draft-picks", "L"],
    ["games", "availability", [22974], "/api/v1/games/22974/availability", "L"],
    ["games", "weather", [22974], "/api/v1/games/22974/weather", "R"],
    ["history", "coverage", [], "/api/v1/historical/coverage", "R"],
    ["history", "games", [], "/api/v1/historical/games", "L"],
    ["history", "game", [22974], "/api/v1/historical/games/22974", "R"],
    ["reference", "nflTop100", [], "/api/v1/nfl-top-100", "L"],
    ["players", "crossReferences", [], "/api/v1/players/cross-references", "L"],
    ["players", "jerseyHistory", ["A/B #7"], "/api/v1/players/A%2FB%20%237/jersey-history", "L"],
    ["players", "transactions", ["A/B #7"], "/api/v1/players/A%2FB%20%237/transactions", "L"],
    ["allStarGames", "proBowl", [2025], "/api/v1/pro-bowls/2025", "R"],
    ["seasons", "broadcastRights", [2025], "/api/v1/season/2025/broadcast-rights", "R"],
    ["seasons", "powerRankings", [2025], "/api/v1/season/2025/power-rankings", "L"],
    ["seasons", "detailedSummary", [2025], "/api/v1/season/2025/summary", "R"],
    ["teams", "history", ["PIT"], "/api/v1/teams/PIT/history", "R"],
    ["teams", "historyField", ["PIT", "logos"], "/api/v1/teams/PIT/history/logos", "F"],
    ["teams", "transactions", ["PIT"], "/api/v1/teams/PIT/transactions", "L"],
    ["seasons", "summary", [2025], "/api/v1/season/2025", "R"],
];

for (const [resource, name, args, path, kind] of cases) {
  test(`${resource}.${name} sends one authenticated GET and retains response metadata`, async () => {
    const record = { id: 123, future_field: null };
    const data = kind === "L" ? [record, record] : kind === "F" ? { field: "logos", value: null } : record;
    const rows = Array.isArray(data) ? data.length : 1;
    const meta = { next_offset: 2, has_more: true };
    const requests = [];
    const client = new NFLMetaClient({ apiKey: "fixture", fetch: async (input, init) => {
      requests.push([new URL(String(input)), init]);
      return Response.json({ data, meta }, { headers: { "X-NFLMeta-Response-Rows": String(rows) } });
    } });
    const result = await client[resource][name](...args, { limit: 2, offset: 0 });
    assert.equal(requests.length, 1);
    const [[url, init]] = requests;
    assert.equal(init.method ?? "GET", "GET");
    assert.equal(new Headers(init.headers).get("X-NFLMeta-Key"), "fixture");
    assert.equal(url.pathname, path);
    if (name !== "summary") assert.deepEqual(Object.fromEntries(url.searchParams), { limit: "2", offset: "0" });
    assert.deepEqual(result.data, data);
    assert.deepEqual(result.meta, meta);
    assert.equal(result.rateLimit.responseRows, rows);
  });
}

for (const [status, code] of [[403, "plan_required"], [404, "not_found"], [429, "rate_limited"]]) {
  test(`weather preserves HTTP ${status} and its error code`, async () => {
    const client = new NFLMetaClient({ apiKey: "fixture", fetch: async () =>
      Response.json({ error: { code, message: "Fixture" } }, { status }) });
    await assert.rejects(client.games.weather(22974),
      error => error instanceof NFLMetaError && error.status === status && error.code === code);
  });
}
