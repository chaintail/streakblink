// LIVE TxLINE adapter — the real half of the LIVE_FEED_SEAM.
//
// Verified against the TxLINE free tier (60s publication delay, no rate
// limits). Auth recipe: a fresh guest JWT via /auth/guest/start goes in
// Authorization: Bearer, AND the api token goes in X-Api-Token — both
// headers on every data request. Odds snapshots require ?asOf=<now-ms>
// (without it the API returns an empty array inside the publication window).
//
// The game loop intentionally stays on the deterministic recorded fixture so
// rounds stay reproducible for judging; this adapter proves live ingestion
// through the same normalization seam. Set TXLINE_API_TOKEN to enable.

const BASE = "https://txline.txodds.com";
const CONSENSUS_BOOKMAKER_ID = 10021; // TXLineStablePriceDemargined

export type LiveOdds = {
  fixtureId: number;
  home: string;
  away: string;
  competition: string;
  kickoff: number; // unix ms
  prices: { home: number; draw: number; away: number }; // decimal odds
  impliedPct: { home: string; draw: string; away: string };
  priceTs: number; // unix ms of the price message
  fetchedAt: number; // unix ms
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

async function txlineGet(path: string): Promise<unknown> {
  const apiToken = process.env.TXLINE_API_TOKEN;
  if (!apiToken) throw new Error("TXLINE_API_TOKEN not configured");
  const jwt = await guestJwt();
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${jwt}`,
      "X-Api-Token": apiToken,
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`txline ${path} → ${res.status}`);
  return res.json();
}

export async function fetchLiveOdds(
  fixtureId = Number(process.env.TXLINE_FIXTURE_ID ?? 18257739)
): Promise<LiveOdds | null> {
  try {
    type FixtureRow = {
      FixtureId: number;
      Participant1: string;
      Participant2: string;
      Competition: string;
      StartTime: number;
    };
    type OddsRow = {
      BookmakerId: number;
      SuperOddsType: string;
      MarketPeriod: string | null;
      PriceNames: string[];
      Prices: number[];
      Pct: string[];
      Ts: number;
    };

    const [fixtures, odds] = await Promise.all([
      txlineGet(`/api/fixtures/snapshot`) as Promise<FixtureRow[]>,
      txlineGet(
        `/api/odds/snapshot/${fixtureId}?asOf=${Date.now()}`
      ) as Promise<OddsRow[]>,
    ]);

    const meta = fixtures.find((f) => f.FixtureId === fixtureId);
    // consensus line: demargined stable price, full-match market only
    const line = odds
      .filter(
        (o) =>
          o.BookmakerId === CONSENSUS_BOOKMAKER_ID &&
          o.SuperOddsType === "1X2_PARTICIPANT_RESULT" &&
          o.MarketPeriod == null
      )
      .sort((a, b) => b.Ts - a.Ts)[0];
    if (!meta || !line) return null;

    const idx = (name: string) => line.PriceNames.indexOf(name);
    return {
      fixtureId,
      home: meta.Participant1,
      away: meta.Participant2,
      competition: meta.Competition,
      kickoff: meta.StartTime,
      prices: {
        home: line.Prices[idx("part1")] / 1000,
        draw: line.Prices[idx("draw")] / 1000,
        away: line.Prices[idx("part2")] / 1000,
      },
      impliedPct: {
        home: line.Pct[idx("part1")],
        draw: line.Pct[idx("draw")],
        away: line.Pct[idx("part2")],
      },
      priceTs: line.Ts,
      fetchedAt: Date.now(),
    };
  } catch {
    return null; // page renders the honest "feed unavailable" state
  }
}
