export type QueryPrimitive = string | number | boolean | Date | null | undefined;
export type QueryValue = QueryPrimitive | QueryPrimitive[];
export type QueryParams = Record<string, QueryValue>;

export type UnknownRecord = Record<string, unknown>;

export interface RateLimitInfo {
  responseRows?: number;
  limit?: number;
  remaining?: number;
  reset?: string;
  policy?: string;
}

export interface NFLMetaEnvelope<TData, TMeta = unknown> {
  data: TData;
  meta?: TMeta;
  status: number;
  rateLimit: RateLimitInfo;
  headers: Headers;
}

export interface FieldValue<TValue = unknown> {
  field: string;
  value: TValue;
}

export interface ListMeta {
  total?: number | null;
  limit?: number;
  offset?: number;
  returned?: number;
  has_more?: boolean;
  [key: string]: unknown;
}

export interface PaginationOptions {
  count?: boolean;
  limit?: number;
  offset?: number;
}

export interface RequestOptions {
  query?: QueryParams;
  signal?: AbortSignal;
  headers?: HeadersInit;
}

export interface TeamCapSpace { team_abbr: string; available_cap_space: number }
export interface CapSpaceMeta extends ListMeta {
  season: number; currency: 'USD'; metric: 'cap_space'; observed_at: string;
  stale: boolean; refresh_schedule: string;
}
export interface AvailabilityReport {
  report_id: string; revision: string; game_id: number; team_abbr: string;
  season_year: number; week: number; report_kind: 'inactives' | 'practice' | 'game_status';
  report_date: string | null; coverage_status: 'unknown' | 'unpublished' | 'partial' | 'complete';
  coverage_basis: string;
  first_observed_at: string; first_delivered_at: string | null;
  latest_revision: string; retained_previous_report: boolean;
  last_checked_at: string; last_check_status: 'succeeded' | 'unknown';
  latest_observed_coverage: AvailabilityReport['coverage_status']; revised: boolean;
  identity_resolved_count: number;
}
export interface InactivePlayer {
  name: string; position: string; note: string | null;
  player_id: number | null; player_key: string | null; canonical_name: string | null;
  identity_status: 'resolved' | 'ambiguous' | 'unresolved'; identity_basis: string | null;
}
export interface StartingQuarterback {
  team_abbr: string; status: "projected" | "confirmed" | "unknown"; reason: string;
  revision: number | null; player_id: number | null; player_key: string | null; player_name: string | null;
  observed_at: string | null; captured_at: string | null; confirmed_at: string | null;
}
export interface StartingQuarterbackMeta {
  game_id: number; kickoff_at: string | null; view: "current" | "history";
  as_of: string | null; returned: number; truncated: boolean;
}

export interface GameInactives {
  game_id: number;
  teams: { team_abbr: string; status: 'confirmed' | 'not_available'; published_at: string | null;
    report: AvailabilityReport | null; players: InactivePlayer[] }[];
}
export interface CurrentReserve {
  return_designated_on?: string | null;
  player_key: string; display_name: string; position: string | null; team_abbr: string;
  roster_status: string; label: string; confirmation: 'confirmed' | 'reported_pending'; updated_at: string | null;
  synced_at?: string | null; effective_date?: string | null;
  date_basis?: 'official_transaction_date' | 'unknown';
}
export type TransactionEventType =
  | 'joined'
  | 'signed'
  | 'agreed_to_terms'
  | 'contract_extended'
  | 'signed_to_practice_squad'
  | 'promoted_from_practice_squad'
  | 'elevated_from_practice_squad'
  | 'reverted_to_practice_squad'
  | 'moved_to_practice_squad'
  | 'placed_on_injured_reserve'
  | 'activated_from_injured_reserve'
  | 'activated_from_reserve'
  | 'placed_on_pup'
  | 'placed_on_nfi'
  | 'placed_on_practice_squad_injured'
  | 'designated_to_return'
  | 'suspended'
  | 'exempt_list'
  | 'released'
  | 'waived'
  | 'claimed_off_waivers'
  | 'retired'
  | 'changed_team'
  | 'traded'
  | 'departed'
  | 'status_change';

export type TransactionDateBasis = string;

export interface PlayerTransaction {
  /** Original stored-row ID, as a decimal string; smallest member of an alias group. */
  transaction_id: string;
  /** All visible physical IDs represented by this row. */
  transaction_record_ids: string[];
  /** SHA-256 content version; not a sequential revision or correction timestamp. */
  transaction_version: string;
  season_year: number; week: number;
  /** Event date or approximate weekly observation date; inspect date_basis. */
  effective_date: string | null; date_basis: TransactionDateBasis;

  /** First recorded time in UTC. */
  observed_at: string | null;
  player_id: number | null; player_key: string | null; player_name: string;
  position: string | null; team_abbr: string | null; team_name: string | null;
  from_team_abbr: string | null; event_type: TransactionEventType;
  from_status: string | null; to_status: string | null;
}

export interface InjuryMeta extends ListMeta { current_reserves: CurrentReserve[]; availability_reports: AvailabilityReport[] }
export interface PracticeDay extends UnknownRecord { date: string; status: 'DNP' | 'LP' | 'FP'; historical_backfill?: boolean; practiced?: boolean | null; report_reason?: string | null; non_injury_related?: boolean; first_observed_at?: string | null }
export interface InjuryRow extends UnknownRecord { report_status?: string | null; game_status?: string | null; practice_days?: PracticeDay[]; practice_only?: boolean; no_game_designation?: boolean }
export interface DepthChartRow extends UnknownRecord {
  player_key: string | null; identity_status?: 'matched' | 'merged' | 'unmatched';
  player_name: string; team_abbr: string | null; position_group: string; position_abbr: string;
  position_slot: number | null; depth_rank: number; captured_at: string;
}
export interface DefenseSpecialTeamsEvent { type: string; unit: 'defense' | 'special_teams' | 'unknown'; team_abbr: string | null; points: number | null; evidence: string}
export interface DefenseSpecialTeamsPlay extends UnknownRecord {
  game_id: number; play_number: number; kick_distance: number | null; field_goal_result: string | null;
  extra_point_result: string | null; kicker_player_key: string | null; provisional: boolean; events: DefenseSpecialTeamsEvent[];
}

export interface DefenseDriveOutcome {
  team_abbr: string; three_and_outs: number; fourth_down_stops: number;
  status: string;
  coverage: string;
  game_unattributed_drive_count: number;
}

export interface PlayerCategoryVerification { status: 'confirmed' | 'unknown'; fields: string[] }
export interface LivePlayerStatRow extends UnknownRecord {
  player_id: number | null; player: string; team_abbr: string; stats: Record<string, number>;
  category_verification: Record<'passing' | 'rushing' | 'receiving', PlayerCategoryVerification> & Record<string, PlayerCategoryVerification>;
  stat_verification: Record<string, {status: 'confirmed' | 'provisional' | 'unknown'; }>;
  provisional_stats: Record<string, number>;
  scoring_events?: PlayerScoringEvent[];
  derived_first_downs?: {
    rushing: number; receiving: number;
    coverage?: 'observed_plays_only';
  };
}

export interface ScoringReadiness extends UnknownRecord {
  status: 'ready' | 'pending';
  scope: string;
  required_fields?: readonly string[];
  unverified_player_count?: number;
  unverified_team_count?: number;
  points_attribution_status?: string;
}

export interface PlayerScoringEvent extends UnknownRecord {
  event_id: string;
  player_id: number;
  team_abbr: string;
  quarter: number;
  clock: string | null;
  points: number;
  unit: string;
  play_type: string;
  recovery_ownership: string | null;
  classifications: string[];
  status: 'confirmed';
}

export type LiveTeamStat = "touchdowns" | "field_goals_made" | "interceptions_thrown" | "first_downs" | "total_yards" | "net_passing_yards" | "rushing_yards" | "turnovers" | "possession_seconds" | "third_down_conversions" | "third_down_attempts" | "penalties" | "penalty_yards";
export interface LiveTeamRow {
  side: "home" | "away";
  team_id: number;
  team_abbr: string;
  stats: Record<LiveTeamStat, number | null>;
  coverage: Record<LiveTeamStat, "complete" | "unavailable">;
}
export interface LiveTeamMeta {
  game_id: number;
  phase: "pre" | "in" | "post" | null;
  observed_at: string | null;
  scoreboard_at: string | null;
  provisional: true;
  status: "live_provisional" | "partial" | "stale" | "unavailable" | "pending";
  stale: boolean;
  revision: string | null;
  returned: number;
}

export interface LivePlayerStats extends UnknownRecord {
  game_id: number;
  phase: 'pre' | 'in' | 'post' | null;
  status: 'not_available' | 'awaiting_plays' | 'live_provisional' | 'awaiting_final' | 'final';
  available: boolean;
  stale: boolean;
  provisional: boolean;
  calculated_at: string | null;
  checked_at: string | null;
  recommended_poll_seconds: number;
  service_level: 'best_effort';
  review_count: number;
  provisional_field_count: number;
  players: LivePlayerStatRow[];
  scoring_readiness?: ScoringReadiness;
  scoring_readiness_scopes?: Record<string, ScoringReadiness>;
  first_down_coverage?: {
    candidate_plays: number; attributed_plays: number; unattributed_plays: number;
    status: 'observed_plays_only';
  };
}

export interface DefenseSpecialTeamsMeta extends ListMeta {
  drive_outcomes?: DefenseDriveOutcome[];
  scoring_readiness?: ScoringReadiness;
  scoring_readiness_scopes?: Record<string, ScoringReadiness>;
  reconciliation?: UnknownRecord & { safety_attribution?: SafetyAttribution };
}

export type GameInjuryOutcome = 'returned' | 'ruled_out' | 'did_not_return';

/** In-game events only; weekly designations and medical reporting are separate. */
export interface GameInjury extends UnknownRecord {
  athlete_id: string;
  player_name: string;
  team_abbr: string;
  injury: string;
  state: string;
  observed_state: string;
  confirmed_outcome: GameInjuryOutcome | null;
  provisional: boolean;
  reported_at: string | null;
  returned_at: string | null;
  ruled_out_at: string | null;
  last_observed_at: string | null;
  outcome_reported_at: string | null;
  outcome_verified_at: string | null;
  outcome_reconciliation?: { status: string; previous_outcome: GameInjuryOutcome | null };
}

export interface GameInjuryMeta extends ListMeta {
  game_id: string;
  scope: 'in_game_injuries';
  phase: string | null;
  completed: boolean;
}

export type ParticipantPosition = 'QB' | 'RB' | 'WR' | 'TE';

export interface PlayerGameParticipantsQuery extends QueryParams {
  season_year: number;
  week: number;
  position: ParticipantPosition;
  season_type?: 'REG';
  limit?: number;
  offset?: number;
}

export interface PlayerGameParticipant extends UnknownRecord {
  participant_row_key: string;
  identity_status: 'resolved' | 'ambiguous' | 'unresolved';
  player_key: string | null;
  player_id: number | null;
  display_name: string;
  position: string;
  season_year: number;
  season_type: 'REG';
  week: number;
  game_id: number;
  game_date: string;
  team_abbr: string;
  opponent_abbr: string;
  home_away: 'home' | 'away';
  pass_att: number | null; pass_cmp: number | null; pass_yds: number | null;
  pass_td: number | null; pass_int: number | null;
  rush_att: number | null; rush_yds: number | null; rush_td: number | null;
  targets: number | null; rec: number | null; rec_yds: number | null;
  rec_td: number | null; fumbles_lost: number | null;
}

export interface PlayerGameParticipantsMeta extends ListMeta {
  season_year: number;
  season_type: 'REG';
  week: number;
  position: ParticipantPosition;
  population: string;
  participation_verification: UnknownRecord;
  covered_games: number;
  coverage_status: string;
  pending_game_count: number;
  pending_game_ids: number[];
  rows_without_boxscore_stats: number;
  rows_without_resolved_player: number;
  ambiguous_boxscore_matches: number;
  coverage_note: string;
}
export interface SafetyAttribution {
  status: 'confirmed' | 'unknown'; totals_reconciled: boolean;
  events: {quarter: number; clock: string | null; credited_team_abbr: string; conceding_team_abbr: string;
    conceding_unit: 'offense' | 'special_teams' | 'unknown'; points: number; status: 'confirmed' | 'unknown'; description: string}[];
  teams: Record<string, {status: 'confirmed' | 'unknown'; offense_conceded: number | null; special_teams_conceded: number | null;
    unknown_conceded: number | null; special_teams_points_conceded: number | null}>;
}

export interface NFLMetaClientOptions {
  apiKey?: string;
  baseUrl?: string;
  timeoutMs?: number;
  fetch?: typeof fetch;
  headers?: HeadersInit;
}

export interface SeasonListItem {
  id: number;
  year: number;
  gameCount?: number;
  [key: string]: unknown;
}

export interface TeamListItem {
  id: number;
  abbr: string;
  city?: string | null;
  nickname?: string | null;
  fullName?: string | null;
  conference?: string | null;
  division?: string | null;
  gameCount?: number;
  [key: string]: unknown;
}

export interface GameListItem {
  /** General game ID for games.get(id) and games.stats(id). */
  id: number;
  /** Separate legacy identifier for playoff-game routes; null for regular games. */
  playoffGameId?: number | null;
  isPlayoff?: boolean | null;
  seasonYear?: number | null;
  week?: number | null;
  round?: string | null;
  gameDate?: string | null;
  kickoffAt?: string | null;
  awayAbbr?: string | null;
  awayName?: string | null;
  homeAbbr?: string | null;
  homeName?: string | null;
  awayScore?: number | null;
  homeScore?: number | null;
  broadcastNetwork?: string | null;
  stadium?: string | null;
  [key: string]: unknown;
}

export interface PlayerListItem {
  player_key: string;
  display_name?: string | null;
  latest_team_abbr?: string | null;
  position?: string | null;
  position_group?: string | null;
  rookie_season?: number | null;
  last_season?: number | null;
  headshot_url?: string | null;
  [key: string]: unknown;
}

export interface ResolvedPlayerEntry extends PlayerListItem {
  requested_player_key: string;
  identity_status: 'matched' | 'merged' | 'alias';
  roster_status?: string | null;
}

export interface ResolvePlayersMeta {
  requested: number;
  returned: number;
  unresolved: Record<string, 'not_found'>;
}

export interface PlayerIdentity {
  player_key: string;
  display_name?: string | null;
  football_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  position_group?: string | null;
  position?: string | null;
  latest_team_abbr?: string | null;
  jersey_number?: string | null;
  rookie_season?: number | null;
  last_season?: number | null;
  status?: string | null;
  years_of_experience?: number | null;
  headshot_url?: string | null;
  [key: string]: unknown;
}

export interface PlayerBio {
  birth_date?: string | null;
  birth_place?: string | null;
  height_in?: number | null;
  weight_lb?: number | null;
  college_name?: string | null;
  college_conference?: string | null;
  draft_year?: number | null;
  draft_round?: number | null;
  draft_pick?: number | null;
  draft_team?: string | null;
  [key: string]: unknown;
}

export interface PlayerIds {
  /**
   * Only the player key is returned. Cross-reference identifiers issued by
   * outside systems are retained internally for a possible future tier but are
   * stripped from every response, so declaring them here described a payload
   * that no longer exists -- and published two supplier-identifying names in a
   * shipped type definition.
   */
  player_key: string;
  [key: string]: unknown;
}

/**
 * One play. Mirrors the `Play` schema in the OpenAPI contract: only the five
 * fields the API always sends are required, everything else depends on the play
 * type (a kickoff has no `down`, a run has no `air_yards`) and the index
 * signature keeps a newly added column from being a breaking change.
 */
export interface PlayListItem {
  game_id: number;
  play_number: number;
  season_year: number;
  season_type: string;
  /** True while in-game results are provisional. */
  provisional: boolean;
  week?: number | null;
  drive_number?: number | null;
  drive_result?: string | null;
  quarter?: number | null;
  game_clock?: string | null;
  posteam_abbr?: string | null;
  defteam_abbr?: string | null;
  down?: number | null;
  yards_to_go?: number | null;
  yardline_100?: number | null;
  play_type?: string | null;
  description?: string | null;
  yards_gained?: number | null;
  success?: boolean | null;
  touchdown?: boolean | null;
  ep?: number | null;
  epa?: number | null;
  wp?: number | null;
  wpa?: number | null;
  cpoe?: number | null;
  passer_player_key?: string | null;
  rusher_player_key?: string | null;
  receiver_player_key?: string | null;
  kicker_player_key?: string | null;
  [key: string]: unknown;
}

/**
 * One aggregated group from /api/v1/plays/summary. `plays` counts everything
 * the filter matched; every rate below is computed over `scrimmage_plays`, and
 * `meta.rate_basis` on the response says so explicitly.
 */
export interface PlaySummaryRow {
  group_key: string;
  plays: number;
  scrimmage_plays: number;
  epa_total?: number | null;
  epa_per_play?: number | null;
  success_rate?: number | null;
  yards_per_play?: number | null;
  pass_rate?: number | null;
  explosive_rate?: number | null;
  first_down_rate?: number | null;
  touchdowns?: number | null;
  turnovers?: number | null;
  cpoe?: number | null;
  [key: string]: unknown;
}

/**
 * One row from /api/v1/plays/leaders. `plays` is the population the role was
 * measured over -- dropbacks, rush attempts, or targets -- not a box-score
 * attempt count, and `yards_gained` is a sum over those plays rather than an
 * official statistic. `meta.play_basis` names the population.
 */
export interface PlayLeaderRow {
  player_key: string;
  plays: number;
  player_name?: string | null;
  team?: string | null;
  teams?: string | null;
  yards_gained?: number | null;
  yards_gained_per_play?: number | null;
  epa_total?: number | null;
  epa_per_play?: number | null;
  success_rate?: number | null;
  touchdowns?: number | null;
  cpoe?: number | null;
  [key: string]: unknown;
}

export interface UsageSnapshot {
  api_key_id: number;
  billing_plan?: string | null;
  minute_request_count?: number;
  minute_limit?: number;
  minute_remaining?: number;
  minute_reset_at?: string | null;
  minute_policy?: string | null;
  request_count?: number;
  lifetime_request_count?: number;
  quota_limit?: number | null;
  quota_remaining?: number | null;
  quota_reset_at?: string | null;
  policy?: string | null;
  [key: string]: unknown;
}

export interface HealthSnapshot {
  status: string;
  db?: boolean;
  [key: string]: unknown;
}

export interface LiveScoreTeam {
  abbr: string;
  name: string;
  logo_url: string | null;
  score: number | null;
}

export interface LiveGameInjury {
  player_name: string;
  team_abbr: string;
  injury: string;
  state: "injury_reported" | "questionable_to_return" | "doubtful_to_return" | "cleared_to_return" | "returned" | "ruled_out";
  reported_at: string;
  returned_at: string | null;
  ruled_out_at: string | null;
  provisional: boolean;
}

export interface LiveScoreGame {
  game_id: number;
  season_year: number;
  week: number | null;
  kickoff_at: string;
  away_team: LiveScoreTeam;
  home_team: LiveScoreTeam;
  phase: "pre" | "in" | "post";
  completed: boolean;
  period: number | null;
  clock: string | null;
  status_detail: string;
  situation: {
    possession_abbr: string;
    down: number;
    distance: number;
    text: string | null;
    /** Current distance to the opponent's goal line; null when unavailable. */
    yardline_100: number | null;
  } | null;
  play_sync: { status: "unknown" | "stale" | "awaiting_play" | "matched"; last_play_id: string | null; last_play_number: number | null };
  observed_at: string | null;
  changed_at: string | null;
  injuries: LiveGameInjury[];
}

export interface LiveScoreMeta {
  available: boolean;
  stale: boolean;
  generated_at: string;
  last_success_at: string | null;
  last_change_at: string | null;
  recommended_poll_seconds: number;
  target_delay_seconds: 20;
  service_level: "best_effort";
}

export interface PlayChange {
  change_id: string;
  revision: number;
  change_type: 'baseline' | 'new' | 'corrected';
  changed_at: string;
  play: UnknownRecord & { game_id:number; play_number:number; provisional:true; description:string; interception:boolean; fumble_lost:boolean };
}
export type PracticeChangesQuery = { season: number; week: number } & (
  | { start?: "latest"; cursor?: never }
  | { cursor: string; start?: never }
);

export interface PracticeTiming {
  report_id: string;
  revision: string;
  first_observed_at: string | null;
  first_delivered_at: string | null;
}
export interface PracticeCoverageReport extends PracticeTiming {
  team_abbr: string;
  date: string;
  coverage_status: 'complete' | 'partial' | 'unpublished' | 'unknown';
  coverage_basis: string | null;
  last_checked_at: string | null;
  last_check_status: string;
  retained_previous_report: boolean | null;
}
export type PracticeChange =
  | { op: "delete"; id: string }
  | (PracticeTiming & {
      op: "upsert";
      id: string;
      team_abbr: string;
      date: string;
      player_key: string | null;
      display_name: string;
      position: string | null;
      status: "DNP" | "NP" | "LP" | "FP" | null;
      injury: string | null;
    });

export interface PracticeChangesMeta {
  coverage: {
    scheduled_teams: number;
    teams_without_reports: string[];
    report_count: number;
    verified_complete_reports: number;
    week_complete: false | null;
    reports: PracticeCoverageReport[];
  };
  cursor_policy: { expires_at: null; retention: "while_baseline_available"; reset_status: 410 };
  season: number;
  week: number;
  returned: number;
  has_more: boolean;
  next_cursor: string;
}

export interface PlayChangesMeta {
  game_id:number; next_cursor:string; has_more:boolean; returned:number;
}

/** Identity annotation on nonheader rows in historical game box-score tables. */
export interface GameBoxscorePlayerRow extends UnknownRecord {
  player: string;
  team: string;
  player_id: number | null;
  player_key: string | null;
  identity_status: string;
}
export interface HistoricalTeamTotal extends UnknownRecord {
  side: 'away' | 'home';
  team_id: number;
  team_abbr: string;
  two_point: {
    offensive_attempts: number;
    offensive_conversions: number;
    passing_attempts: number;
    passing_conversions: number;
    rushing_attempts: number;
    rushing_conversions: number;
    defensive_conversion_returns: number;
  };
  defense: Record<'regular' | 'special_teams' | 'miscellaneous' | 'all_situations_tackles', Record<string, number | null>>;
  returns: Record<'punt' | 'kickoff' | 'interception', Record<string, number | null>>;
  fumbles: Record<string, number | null>;
  kicking: Record<string, number | null | Record<string, number | null>>;
  coverage: Record<'two_point' | 'defense' | 'returns' | 'fumbles' | 'kicking', 'verified' | 'partial'>;
  field_status: Record<string, { status: 'unavailable' | 'not_applicable'; reason: string }>;
}
export interface HistoricalTeamTotalsCoverage {
  status: 'verified' | 'partial' | 'needs_review';
  version: string;
  basis: string;
  reason?: string;
}
export interface GameStatTables extends UnknownRecord {
  team_totals?: HistoricalTeamTotal[];
  team_totals_coverage?: HistoricalTeamTotalsCoverage;
  boxscore: (UnknownRecord & {
    player_offense: Array<GameBoxscorePlayerRow | UnknownRecord>;
    player_defense: Array<GameBoxscorePlayerRow | UnknownRecord>;
    kicking: Array<GameBoxscorePlayerRow | UnknownRecord>;
    returns: Array<GameBoxscorePlayerRow | UnknownRecord>;
    coverage_status?: 'partial';
    coverage_notes?: string;
    player_identity_version: string;
    player_identity_coverage: string;
  }) | null;
  advanced: UnknownRecord | null;
}
