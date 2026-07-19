// ---------------------------------------------------------------------------
// SYNTHETIC FIXTURE — a recorded, TxLINE-shaped match timeline.
//
// This is deterministic replay data in the shape a TxODDS TxLINE feed
// delivers (event stream + price snapshots). No live credentials are used;
// the UI labels this honestly everywhere. To go live, swap `FIXTURE.events`
// for the real feed in src/lib/txline.ts (see LIVE_FEED_SEAM below).
// ---------------------------------------------------------------------------

export type Team = "FRA" | "BRA";

export type FixtureEvent =
  | {
      kind: "goal";
      clock: string; // match clock at the event
      team: Team;
      prices: { FRA: number; BRA: number }; // next-goal prices before the event
    }
  | {
      kind: "card";
      clock: string;
      team: Team;
      card: "yellow" | "red";
      prices: { FRA: number; BRA: number }; // next-card prices before the event
    }
  | {
      kind: "stat";
      clock: string;
      stat: string; // TxLINE-ish stat key
      statLabel: string; // human label
      value: number; // value delivered by this update
      line: number; // the over/under line quoted before the update
      prices: { OVER: number; UNDER: number };
    };

export const FIXTURE = {
  fixtureId: "syn-wc2026-fra-bra-replay",
  label: "SYNTHETIC FIXTURE — recorded TxLINE-shaped replay (compressed, loops)",
  home: "FRA" as Team,
  away: "BRA" as Team,
  title: "France vs Brazil — synthetic World Cup replay",
  events: [
    { kind: "stat", clock: "4'", stat: "total_shots", statLabel: "Total shots", value: 3, line: 2.5, prices: { OVER: 1.72, UNDER: 2.05 } },
    { kind: "goal", clock: "12'", team: "FRA", prices: { FRA: 1.85, BRA: 2.1 } },
    { kind: "card", clock: "19'", team: "BRA", card: "yellow", prices: { FRA: 2.3, BRA: 1.65 } },
    { kind: "stat", clock: "23'", stat: "corners", statLabel: "Corners", value: 2, line: 2.5, prices: { OVER: 1.9, UNDER: 1.9 } },
    { kind: "goal", clock: "27'", team: "BRA", prices: { FRA: 1.7, BRA: 2.25 } },
    { kind: "card", clock: "33'", team: "FRA", card: "yellow", prices: { FRA: 2.05, BRA: 1.8 } },
    { kind: "stat", clock: "38'", stat: "shots_on_target", statLabel: "Shots on target", value: 5, line: 4.5, prices: { OVER: 1.95, UNDER: 1.85 } },
    { kind: "goal", clock: "44'", team: "BRA", prices: { FRA: 2.0, BRA: 1.9 } },
    { kind: "stat", clock: "45+2'", stat: "fouls", statLabel: "Fouls", value: 11, line: 12.5, prices: { OVER: 2.1, UNDER: 1.75 } },
    { kind: "card", clock: "51'", team: "BRA", card: "yellow", prices: { FRA: 2.2, BRA: 1.7 } },
    { kind: "goal", clock: "57'", team: "FRA", prices: { FRA: 1.95, BRA: 1.95 } },
    { kind: "stat", clock: "61'", stat: "corners", statLabel: "Corners", value: 7, line: 6.5, prices: { OVER: 1.8, UNDER: 2.0 } },
    { kind: "card", clock: "66'", team: "FRA", card: "yellow", prices: { FRA: 1.9, BRA: 1.95 } },
    { kind: "goal", clock: "71'", team: "FRA", prices: { FRA: 1.75, BRA: 2.2 } },
    { kind: "stat", clock: "75'", stat: "total_shots", statLabel: "Total shots", value: 19, line: 18.5, prices: { OVER: 1.88, UNDER: 1.92 } },
    { kind: "card", clock: "79'", team: "BRA", card: "yellow", prices: { FRA: 2.4, BRA: 1.6 } },
    { kind: "goal", clock: "84'", team: "BRA", prices: { FRA: 2.15, BRA: 1.78 } },
    { kind: "stat", clock: "88'", stat: "shots_on_target", statLabel: "Shots on target", value: 11, line: 11.5, prices: { OVER: 2.0, UNDER: 1.85 } },
    { kind: "goal", clock: "90+3'", team: "FRA", prices: { FRA: 2.3, BRA: 1.7 } },
    { kind: "card", clock: "90+5'", team: "FRA", card: "red", prices: { FRA: 1.85, BRA: 2.0 } },
  ] as FixtureEvent[],
};

// LIVE_FEED_SEAM: in production, a thin adapter subscribes to the TxLINE
// stream (WebSocket or the on-chain txoracle pricing accounts), normalizes
// each update into `FixtureEvent`, and pushes it onto a rolling window that
// replaces FIXTURE.events. The replay engine, Blink handlers, resolution and
// streak logic are all downstream of this type and do not change.
