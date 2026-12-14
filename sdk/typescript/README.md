# `@nflmeta/sdk`

## 0.7.0 practice coverage and reserve moves

Use `await client.injuries.reserveChanges({ days: 7 })` to list recorded placements, return designations and activations. A designation does not confirm activation. Check `date_basis` and `transaction_version`. Each transaction costs one row.

Read `meta.coverage.reports` on practice sync even when no players changed. Report publication and modification times can be null. Observation times describe NFLMeta collection. Missing teams or partial reports mean incomplete coverage. Otherwise week completeness remains unknown. Cursors have no time limit while their baseline remains available. Rebuild that week on HTTP 410.

## 0.5.0 live team totals

```typescript
const teams = await client.games.liveTeamStats(22974); // Builder or higher
for (const team of teams.data) {
  if (team.coverage.touchdowns === "complete") console.log(team.team_abbr, team.stats.touchdowns);
}
```

Poll no faster than every 30 seconds. Replace both team rows when the revision changes. An empty result means no current totals.

## 0.4.0 weekly practice sync

```typescript
const page = await client.injuries.practiceChanges({ season: 2026, week: 14 });
```

Use a separate cursor for each regular-season week. Coverage begins in Week 5 of 2026.
Omit the cursor to load the week, or set `start` to `"latest"` once for future changes only.
Apply every `op` (upsert or delete) by `id` before saving `meta.next_cursor`.
Pass that value as `cursor` without `start`. Continue while `meta.has_more` is true,
then reuse the last cursor on the next poll. Pages contain at most 500 changes.
An empty poll costs one request and zero rows. On HTTP 410, rebuild that week from scratch.

## 0.3.2: selected live players and scoring coverage

```typescript
const selected = await client.games.livePlayerStats(22940, { playerIds: [16838, 17166] });
const drives = await client.games.defenseSpecialTeams(22940);
```

`playerIds` accepts 1–250 canonical NFLMeta player IDs. Only returned player rows
count toward usage; freshness and scoring readiness still describe the whole
game. `players[].derived_first_downs` is play-derived, and live observed counts
are lower bounds. `first_down_coverage` reports unattributed plays. The D/ST
`meta.drive_outcomes` coverage is `source_drive_summary` when a validated
completed-drive snapshot is available or `observed_drives_only` for the
historical fallback. Missing credits are unknown, not zero; these are not
ready-made fantasy totals.

## 0.3.1: historical game statistics

Use `client.games.stats(game_id)` in Python or `client.games.stats(gameId)`
in TypeScript to fetch game box scores and advanced statistics. TypeScript now
includes box-score player identity and historical team-total types, plus the
optional `playoffGameId` on game-list results.

Preserve null player identities and partial coverage metadata. Historical team
totals can include two-point conversions, defense, returns, fumbles and kicking;
inspect `team_totals_coverage` and per-field availability before using them.
Existing low-level calls and API response envelopes remain compatible.

## 0.3.0: game injuries, participants and scoring

```typescript
const injuries = await client.games.injuries(22850);
const participants = await client.stats.players.gameParticipants({
  season_year: 2026, week: 6, position: "WR", limit: 50, offset: 0,
});
const scoring = await client.games.livePlayerStats(22850);
console.log(scoring.data.scoring_readiness_scopes);
const events = await client.games.defenseSpecialTeams(22850);
console.log(events.meta?.scoring_readiness_scopes);
```

Use an initialized server-side client. `games.injuries` reports game-return
outcomes independently of weekly designations and postgame medical reporting.
Keep `observed_state`, `confirmed_outcome`, `reported_at` and uncertainty distinct;
these outcomes do not establish future availability or a medical prognosis.

`gameParticipants` covers recorded REG snap participants at QB, RB, WR and TE
for seasons 2013–2026. Seasons before 2021 have at most 17 regular-season weeks;
later seasons have 18. REST/SDK pages support `limit` 1–250 and `offset` 0–10000.
Use `participant_row_key` as the stable row identity. Preserve unresolved player
keys and null stats. Inspect `coverage_status`, `pending_game_ids`,
`participation_verification` and `has_more`; a successful response does not mean
the week is complete. Each returned injury or participant record costs one row;
coverage metadata costs no extra rows.

Check each scoring-readiness scope independently: return touchdowns, recovery
ownership, defensive conversions, special-teams attribution, blocked punts and
opponent scoring components have separate evidence requirements. Unknown and
pending values are not zero. Live statistics remain provisional; honor
`recommended_poll_seconds` (at least 30 seconds). Historical scoring verification
covers explicitly supported examples, not every historical game. All responses
preserve the API envelope, rate-limit headers and unknown future fields.

Official TypeScript SDK for the NFLMeta API.

## Current-season helpers

```ts
await client.teams.capSpace({ season: 2026, team_abbr: "NE" });
await client.games.inactives(22773);
await client.injuries.list({ season: 2026, week: 1 });
await client.teams.injuries("NE", { season: 2026, week: 1 });
await client.players.injuries("player-key", { season: 2026 });
await client.players.resolve(["patrick-mahomes", "josh-allen"]);
await client.teams.roster("NE", { year: 2026, count: true });
```

Use an initialized server-side `client` as shown below. Cap space is a daily
estimate: inspect `meta.observed_at` and `meta.stale`. Inactives use
`confirmed` or `not_available`; unavailable is not an empty confirmed list.
Injury `meta.current_reserves` is current, not historical; `reported_pending`
does not mean confirmed. Preserve the distinction between `report_status` and
`game_status`. List totals can be null or absent; request `count: true` where
supported, or paginate using `returned` and `has_more`. Existing live-score,
play-by-play and historical analytics helpers are unchanged.
Bulk player resolution accepts 1–100 keys per request. Use returned
`requested_player_key` and `player_key` to update your own mapping;
`meta.unresolved` names keys with no match. Only returned player records count
toward your row allowance.

## Install

```bash
npm install @nflmeta/sdk
```

## Quickstart

```ts
import { NFLMetaClient } from "@nflmeta/sdk";

const client = new NFLMetaClient({
  apiKey: process.env.NFLMETA_API_KEY,
});

const team = await client.teams.get("PIT", { season: 2025 });
const player = await client.players.identity("josh-allen-1996");
const usage = await client.usage.get();
const live = await client.liveScores.get({ phase: "in" });

console.log(team.data.displayName);
console.log(player.data.display_name);
console.log(usage.data.quota_remaining);
```

## What The SDK Does

- sends `X-NFLMeta-Key` automatically when you provide `apiKey`
- preserves the API envelope shape: `data`, optional `meta`, plus parsed rate-limit headers
- throws typed HTTP errors for common failure cases
- exposes the main API surfaces as resource clients instead of forcing raw URL construction
- still gives you a low-level `client.get(path, { query })` escape hatch for any route not wrapped yet

## Configuration

```ts
const client = new NFLMetaClient({
  apiKey: process.env.NFLMETA_API_KEY,
  baseUrl: "https://nflmeta.org",
  timeoutMs: 10_000,
});
```

Options:

- `apiKey`: optional API key for authenticated routes
- `baseUrl`: defaults to `https://nflmeta.org`
- `timeoutMs`: request timeout in milliseconds
- `fetch`: optional custom `fetch` implementation
- `headers`: optional default headers merged into each request

## Returned Shape

Every SDK method returns the API envelope plus request metadata:

```ts
const response = await client.games.list({ season: 2025, week: 1 });

response.data;
response.meta;
response.status;
response.rateLimit.limit;
response.rateLimit.remaining;
```

## Resource Coverage

The SDK wraps the main public surfaces:

- `health`
- `liveScores`
- `usage`
- `metadata`
- `seasons`
- `teams`
- `players`
- `games`
- `plays`
- `playoffGames`
- `standings`
- `playoffs`
- `superBowls`
- `history`
- `hallOfFame`
- `contributors`
- `executives`
- `staff`
- `coaches`
- `assets`
- `allStarGames`
- `stats.players`
- `reference`

Examples:

```ts
await client.seasons.list({ year_from: 2000, year_to: 2025 });
await client.teams.profile("PIT", { season: 2025 });
await client.players.bio("josh-allen-1996");
await client.players.careerField("josh-allen-1996", "pass_passer_rating");
await client.games.extras(12001);
await client.liveScores.get(); // Full current slate
await client.liveScores.get({ phase: "in" }); // Includes halftime/overtime
await client.liveScores.get({ game_ids: "12345,12346" }); // Includes final scores
await client.superBowls.byTeam("PIT");
await client.reference.venue("m-t-bank-stadium");
await client.stats.players.search({ search: "Mahomes" });
await client.plays.summary({ season: 2024, group_by: "team" });
await client.plays.leaders({ season: 2024, role: "passer" });
await client.plays.list({ game_id: 21390, skip_markers: true });
```

`plays.list` is metered per play and the API refuses an unnarrowed request with
`400 invalid_request`: pass `game_id`, or `player`, or `season` together with one
of `week`, `team` or `opponent`. `plays.summary` and `plays.leaders` answer
season-wide questions server-side in tens of rows.

## Errors

The SDK throws typed errors:

- `NFLMetaBadRequestError`
- `NFLMetaUnauthorizedError`
- `NFLMetaNotFoundError`
- `NFLMetaRateLimitError`
- `NFLMetaTimeoutError`
- `NFLMetaError`

```ts
import { NFLMetaNotFoundError } from "@nflmeta/sdk";

try {
  await client.teams.get("BAD");
} catch (error) {
  if (error instanceof NFLMetaNotFoundError) {
    console.error(error.message);
  }
}
```

## Escape Hatch

You can call any route directly:

```ts
const raw = await client.get("/api/v1/reference/team-colors", {
  query: { limit: 10 },
});
```

That makes the SDK usable immediately even when a new endpoint lands before a wrapper method is added.

The path is resolved against `baseUrl` and has to stay there. A URL on another
origin is refused with `NFLMetaInvalidUrlError` **before** any header is built,
and a redirect that would leave the origin is refused rather than followed —
your API key travels in the `X-NFLMeta-Key` header, and neither `fetch` nor
`urllib` strips a custom header when a redirect crosses origins. Same-origin
absolute URLs still work.

Live-score filters select games from the current live-score window. Supply comma-separated `game_ids` as a string. Only returned games count toward row usage; empty results cost zero rows. Request limits still apply. Poll IDs without `phase=in` to receive final scores.

The optional live-score arguments require an SDK release containing this change; older SDK clients can call the filtered REST URL directly.

## 0.2.0: selected events, historical practice and identity-aware depth charts

Keep returned metadata: unknown distance or attribution is not zero; historical records are not certified pre-kickoff snapshots. Depth-chart `identity_status` describes identity, not vacancy. Player lookup resolves retained aliases; preserve your own player/Favorites IDs. A one-time Sleeper crosswalk can be requested through support; no public external-ID lookup is provided.

```ts
const events = await client.games.defenseSpecialTeams(11565, {limit: 100, offset: 0});
const chart = await client.teams.depthChart("NE");
const leagueCharts = await client.depthCharts.list({season: 2026, limit: 100});
const changes = await client.depthCharts.changes({team: "NE", days: 7});
const history = await client.rosters.list({season: 2020, week: 2});
const practice = await client.injuries.list({season: 2020, date: "2020-09-16"});
const scores = await client.liveScores.get({phase: "in", game_ids: "22834,22835"});
```


### Live score / play alignment

`game.play_sync.status === "matched"` means the scoreboard's explicit last-play
reference exists in NFLMeta's provisional timeline. Match `last_play_number` to
`play_number` for the same `game_id` from `client.plays.list`.
`unknown`, `awaiting_play`, or `stale` means keep the play description pending.
Do not equate a play's starting state with the current scoreboard situation.
No shared live reference can be retroactively inferred from timestamps.

## Live play revisions

See [live correction contract](https://nflmeta.org/api-docs/core-endpoints#play-corrections) for the game-scoped cursor feed, baseline semantics and finalized-data limits. The new game helper/tool preserves next_cursor and material revisions.

## Continuous live collectors

Set `timeoutMs` explicitly for a continuously running collector (for example `15_000` for live polling).
The SDK does not retry automatically. Maintain independent polling and error state
for each game and endpoint. Retry network failures and HTTP 5xx responses with
bounded exponential backoff and jitter; honor `Retry-After` on HTTP 429 and inspect
`X-RateLimit-Policy` to distinguish a short request limit from a monthly allowance.
Do not retry a monthly allowance refusal every few seconds. Persist the last
successfully processed play-change cursor only after processing its page; retain
it on failed requests. A successful empty page means no changes in that page,
whereas a failed request means freshness is unknown. Keep advancing one healthy
game when another game's request fails. An unchanged game clock during a break
is not, by itself, evidence of an outage.

## Final scoring verification (0.2.4)

This release describes the deployed final-scoring response fields and current
field position. Import `LivePlayerStatRow`, `PlayerCategoryVerification` and
`SafetyAttribution` when typing generic API requests:

```ts
import type { LivePlayerStatRow, SafetyAttribution } from "@nflmeta/sdk";

const players = await client.get<{ players: LivePlayerStatRow[] }>(
  "/api/v1/games/22834/live-player-stats",
);
const defense = await client.get<unknown[], {
  reconciliation: { safety_attribution: SafetyAttribution };
}>("/api/v1/games/22834/defense-special-teams", { query: { limit: 1 } });
```

For each final player, `category_verification` reports the passing, rushing and
receiving field subsets confirmed against complete official tables. Confirmed
zeros mean no activity; unknown or omitted fields stay pending. Do not infer zero
from player position. Undefined rates such as zero-attempt passer rating are not
synthesized. Live fields remain provisional until final evidence confirms them.

`meta.reconciliation.safety_attribution` identifies offense versus special-teams
concessions when official evidence resolves them. Confirmed
`special_teams_points_conceded` supplies only the safety component of points
allowed; it is not a complete fantasy points-allowed calculation. These
verification metadata fields introduce no additional billable statistic rows.

Live-score `situation.yardline_100` and `field_position_source` describe current
field position when available; null means unavailable or conflicting evidence.
These fields describe the scoreboard situation, not an atomic play revision.
Existing client methods, authentication and play-change cursors are unchanged.

### Availability report evidence

Game inactive responses retain official `source_name` and `source_url`, expose
canonical player IDs for unique matches, and include report coverage/revision
metadata. Injury response metadata includes `availability_reports` independently
of player pagination. Unknown fields and ambiguous identities remain null.
Report completeness is separate from finality and later corrections.
Publication, first observation and first delivery timestamps have distinct meanings;
unknown official publication time is null. Current reserves and transactions
separate supported official effective dates from synchronization and weekly observations.


## Transaction records

Version 0.2.6 adds the exported `PlayerTransaction`, `TransactionEventType` and
`TransactionDateBasis` types. The event union includes temporary elevations,
practice-squad reversions, waivers and the other official and weekly roster
transaction categories accepted by the API.

```ts
import { NFLMetaClient, type PlayerTransaction } from '@nflmeta/sdk';

const client = new NFLMetaClient({ apiKey: process.env.NFLMETA_API_KEY });
const result = await client.get<PlayerTransaction[]>('/api/v1/transactions', {
  query: { season: 2026, type: 'elevated_from_practice_squad', limit: 20 },
});
```

Inspect `date_basis` before interpreting `effective_date`: official event dates,
approximate weekly observations and unknown dates are distinct. `observed_at`
is the first retained warehouse observation, not the source publication time.
Successful JSON responses expose their billable record count through
`result.headers.get('X-NFLMeta-Response-Rows')`.


### Game identifiers

Every `id` returned by the games list identifies the same game in the general
game detail and statistics endpoints, including postseason games. For the
separate playoff-game endpoints, use `playoffGameId`. Previously cached
postseason list IDs used that separate namespace; refresh those lists before
using general-game endpoints. Pagination applies to the combined game list.


### Historical game player IDs

```ts
const result = await client.games.stats(22499);
const players = result.data.boxscore?.player_offense;
```

Historical box-score rows include `player_id`, `player_key` and `identity_status`.
Use IDs with `matched` status. Ambiguous, unresolved and changed identities keep
null IDs. Identity-only matches preserve original names and statistics. Finite
corrections from official named-player records can reconstruct or separate
same-name rows, returning only supported fields with partial coverage and an
explanation. Each returned player statistic row uses normal row accounting.
Reviewed coverage is
stored 1966–2025 history and verified 2026 provider records. Some recovered
historical postseason boxes expose `coverage_status: partial` and
`coverage_notes`. Missing fields and empty tables are unknown; do not assume
zero or complete coverage. Identity coverage does not imply statistical completeness.

### Calculated playoff status (Builder and higher)
Use `await client.playoffs.status({season: 2026, team: "ARI"})`. A value of `null` means unknown. Pass `week: 13` for a completed-week replay.
