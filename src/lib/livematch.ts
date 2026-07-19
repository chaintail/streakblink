// LIVE World Cup Final match state — real TxLINE scores feed (free tier,
// ~60s publication delay), fixture 18257739 Spain v Argentina.
//
// The goal-record dialect isn't observable pre-match on the free tier, so
// parsing is deliberately defensive, in order of trust:
//   1. explicit score fields found anywhere in the record (score progression
//      is the ground truth: home increment = Spain goal, away = Argentina),
//   2. Action names matching /goal/ with a team hint in Data,
//   3. anything else goal-shaped resolves as UNK → that market VOIDS
//      (voided picks are ignored, never counted as wins or losses).
const BASE = "https://txline.txodds.com";
export const FINAL_FIXTURE_ID = 18257739;
export const HOME = { code: "ESP", name: "Spain", participantId: 3021 };
export const AWAY = { code: "ARG", name: "Argentina", participantId: 1489 };
export const LIVE_QID_BASE = 2_000_000_000; // qid = base + goal ordinal

type ScoreRecord = {
  Action?: string;
  GameState?: string;
  StatusId?: number;
  Ts?: number;
  Seq?: number;
  StartTime?: number;
  Id?: number;
  Data?: Record<string, unknown>;
  Stats?: Record<string, unknown>;
};

export type Goal = {
  n: number; // ordinal, 1-based
  team: "ESP" | "ARG" | "UNK";
  ts: number; // feed publication ms
};

export type MatchState = {
  status: "pre" | "live" | "finished" | "unknown";
  gameState: string;
  kickoff: number;
  score: { esp: number; arg: number };
  goals: Goal[];
  nextGoalN: number;
  recordCount: number;
  fetchedAt: number;
};

let jwtCache: { token: string; at: number } | null = null;
async function guestJwt(): Promise<string> {
  if (jwtCache && Date.now() - jwtCache.at < 10 * 60_000) return jwtCache.token;
  const res = await fetch(`${BASE}/auth/guest/start`, {
    method: "POST",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`guest auth ${res.status}`);
  const { token } = await res.json();
  jwtCache = { token, at: Date.now() };
  return token;
}

// pull a home/away score pair out of arbitrary record fields, if present
function extractScore(rec: ScoreRecord): { h: number; a: number } | null {
  for (const bag of [rec.Data, rec.Stats, rec as Record<string, unknown>]) {
    if (!bag || typeof bag !== "object") continue;
    const b = bag as Record<string, unknown>;
    for (const [hk, ak] of [
      ["HomeScore", "AwayScore"],
      ["Score1", "Score2"],
      ["home", "away"],
      ["Home", "Away"],
    ]) {
      if (typeof b[hk] === "number" && typeof b[ak] === "number")
        return { h: b[hk] as number, a: b[ak] as number };
    }
    if (typeof b["Score"] === "string") {
      const m = /^(\d+)\s*[-:]\s*(\d+)$/.exec(b["Score"] as string);
      if (m) return { h: Number(m[1]), a: Number(m[2]) };
    }
  }
  return null;
}

function teamHint(rec: ScoreRecord): "ESP" | "ARG" | null {
  const bags = [rec.Data, rec.Stats, rec as Record<string, unknown>];
  for (const bag of bags) {
    if (!bag || typeof bag !== "object") continue;
    const b = bag as Record<string, unknown>;
    for (const key of ["ParticipantId", "TeamId", "ScorerTeamId"]) {
      if (b[key] === HOME.participantId) return "ESP";
      if (b[key] === AWAY.participantId) return "ARG";
    }
    for (const key of ["Team", "Side"]) {
      const v = typeof b[key] === "string" ? (b[key] as string).toLowerCase() : "";
      if (v === "home" || v === "1" || v === "part1") return "ESP";
      if (v === "away" || v === "2" || v === "part2") return "ARG";
    }
    // Verified live at goal #1 (2026-07-19 ~17:26 ET): the real "goal"
    // Action carries a numeric top-level "Participant" field (1 = home,
    // 2 = away) -- a third, distinct convention from ParticipantId/Team.
    if (b["Participant"] === 1) return "ESP";
    if (b["Participant"] === 2) return "ARG";
  }
  return null;
}

let cache: { at: number; data: MatchState } | null = null;
let inflight: Promise<MatchState> | null = null;

export async function fetchMatchState(): Promise<MatchState> {
  if (cache && Date.now() - cache.at < 20_000) return cache.data;
  if (inflight) return inflight;
  inflight = buildMatchState()
    .then((d) => {
      cache = { at: Date.now(), data: d };
      return d;
    })
    .finally(() => (inflight = null));
  return inflight;
}

// Verified live (2026-07-19, second goal window): the free-tier snapshot
// endpoint served visibly DIFFERENT record sets to near-simultaneous
// requests -- almost certainly different backend nodes at different lag,
// causing the public market to flap between states depending on which
// node answered a given request. A single fetch is not trustworthy on its
// own. Fetch several times in parallel and take the UNION of every record
// seen (deduped) -- since goal/discard detection only ever ADDS
// information as more records are seen (an Id present in fewer of the N
// fetches is still counted if present in even one), this is monotonic
// in the information that matters without needing any persistent store.
async function fetchSnapshotRecords(
  jwt: string,
  apiToken: string
): Promise<ScoreRecord[]> {
  const url = `${BASE}/api/scores/snapshot/${FINAL_FIXTURE_ID}`;
  const headers = { Authorization: `Bearer ${jwt}`, "X-Api-Token": apiToken };
  const attempts = await Promise.allSettled(
    [0, 1, 2].map(() => fetch(url, { headers, cache: "no-store" }))
  );
  const merged = new Map<string, ScoreRecord>();
  let anyOk = false;
  for (const attempt of attempts) {
    if (attempt.status !== "fulfilled" || !attempt.value.ok) continue;
    anyOk = true;
    const records = (await attempt.value.json()) as ScoreRecord[];
    for (const r of records) {
      const key = `${r.Id ?? ""}:${r.Seq ?? ""}:${r.Action ?? ""}:${r.Ts ?? ""}`;
      merged.set(key, r);
    }
  }
  if (!anyOk) throw new Error("scores snapshot: all fetch attempts failed");
  return [...merged.values()];
}

async function buildMatchState(): Promise<MatchState> {
  const apiToken = process.env.TXLINE_API_TOKEN;
  if (!apiToken) throw new Error("TXLINE_API_TOKEN not configured");
  const jwt = await guestJwt();
  const records = await fetchSnapshotRecords(jwt, apiToken);
  records.sort((a, b) => (a.Seq ?? 0) - (b.Seq ?? 0));

  const kickoff = records.find((r) => r.StartTime)?.StartTime ?? 1784487600000;
  const gameState =
    [...records].reverse().find((r) => r.GameState)?.GameState ?? "unknown";
  const statusId = [...records].reverse().find((r) => r.StatusId != null)?.StatusId;

  // Verified live at goal #1 (2026-07-19 ~17:29 ET): a VAR-reviewed goal
  // that's overturned isn't marked by a cancel/disallow keyword on the
  // GOAL record itself -- the feed instead emits a SEPARATE later record,
  // Action "action_discarded", whose "Id" matches the original goal
  // record's "Id". A same-record keyword scan (the `cancelled` check
  // below) can never catch this; it requires cross-record Id tracking.
  const discardedIds = new Set(
    records
      .filter((r) => /discard/.test((r.Action ?? "").toLowerCase()) && r.Id != null)
      .map((r) => r.Id)
  );

  const goals: Goal[] = [];
  let h = 0;
  let a = 0;
  for (const rec of records) {
    const action = (rec.Action ?? "").toLowerCase();
    const ts = rec.Ts ?? Date.now();
    const cancelled =
      /cancel|disallow|no_goal|var_no/.test(action) ||
      (rec.Id != null && discardedIds.has(rec.Id));

    // trust explicit score progression first
    const sc = extractScore(rec);
    if (sc && (sc.h > h || sc.a > a)) {
      while (h < sc.h) {
        h++;
        goals.push({ n: goals.length + 1, team: "ESP", ts });
      }
      while (a < sc.a) {
        a++;
        goals.push({ n: goals.length + 1, team: "ARG", ts });
      }
      continue;
    }
    // Verified live at kickoff: "goal_kick" is a routine goalkeeper restart
    // in this feed's Action vocabulary, not a scored goal — a bare /goal/
    // match false-positives on it dozens of times a match. Exclude it (and
    // any goal_kick_* variant) explicitly; the real scoring Action string
    // is unobserved pre-match, so stay permissive otherwise.
    if (/(^|_)goal(?!_kick)/.test(action) && !cancelled) {
      const hint = teamHint(rec);
      if (hint === "ESP") h++;
      if (hint === "ARG") a++;
      goals.push({ n: goals.length + 1, team: hint ?? "UNK", ts });
    }
  }

  const gs = gameState.toLowerCase();
  let status: MatchState["status"] = /finish|ended|full_?time|ft|final/.test(gs)
    ? "finished"
    : /progress|running|live|half|period|play|1st|2nd|break/.test(gs)
      ? "live"
      : /sched|pre|not_?started/.test(gs)
        ? "pre"
        : "unknown";

  // Verified live at kickoff (2026-07-19): this feed's GameState field stays
  // "scheduled" for the whole match and never reflects live play. StatusId
  // is the dialect's real signal instead: 1 = pre-kickoff (confirmed by the
  // real 1→2 transition at the actual kickoff whistle), 2 = in play,
  // 3 = halftime (confirmed by Clock.Running=false at Clock.Seconds=2700,
  // i.e. exactly 45:00 — the real first-half whistle). Treat any StatusId
  // >= 2 as match-started; corroborate only, never downgrades an explicit
  // GameState "finished" read.
  if (status === "pre" && statusId != null && statusId >= 2) status = "live";

  // Verified live at full-time (2026-07-19 ~18:07 ET): the real match-end
  // signal is Action "game_finalised" with StatusId 100 -- carries the
  // official post-match PlayerStats box score, the most authoritative
  // record this feed emits. GameState never said "finished" even here
  // (still "scheduled"), so this can only be caught by scanning for the
  // Action itself. Observed, not guessed -- same standard as every other
  // fix tonight.
  if (records.some((r) => (r.Action ?? "").toLowerCase() === "game_finalised")) {
    status = "finished";
  }

  return {
    status,
    gameState,
    kickoff,
    score: { esp: h, arg: a },
    goals,
    nextGoalN: goals.length + 1,
    recordCount: records.length,
    fetchedAt: Date.now(),
  };
}

export function liveQid(goalN: number): number {
  return LIVE_QID_BASE + goalN;
}
