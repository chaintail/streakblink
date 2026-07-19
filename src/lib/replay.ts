import { FIXTURE, FixtureEvent } from "./fixture";

// Deterministic replay clock. Every ROUND_SEC seconds a new prediction round
// opens, keyed to the next event in the fixture (looping). Rounds are
// absolute (indexed from EPOCH), so every round id (qid) is globally unique
// and resolvable from the fixture alone — no stored state.
export const EPOCH = 1784400000; // fixed anchor, in the past
export const ROUND_SEC = 90; // one round per fixture event
export const PREDICT_SEC = 60; // taps accepted for the first 60s
export const BLOCKTIME_GRACE_SEC = 10; // confirmation latency allowance

export type Option = { value: string; label: string };

export type Round = {
  qid: number;
  event: FixtureEvent;
  question: string;
  options: Option[];
  outcome: string; // value of the correct option
  outcomeLabel: string;
  startsAt: number; // unix
  locksAt: number; // unix — predictions must land before this
  endsAt: number; // unix — next round starts
  clock: string; // match clock of the upcoming event
  prices: Record<string, number>;
};

export function nowSec(): number {
  return Math.floor(Date.now() / 1000);
}

export function currentQid(now: number = nowSec()): number {
  return Math.floor((now - EPOCH) / ROUND_SEC);
}

function teamName(t: "FRA" | "BRA"): string {
  return t === "FRA" ? "France" : "Brazil";
}

export function roundFor(qid: number): Round {
  const events = FIXTURE.events;
  const event = events[((qid % events.length) + events.length) % events.length];
  const startsAt = EPOCH + qid * ROUND_SEC;
  const base = {
    qid,
    event,
    startsAt,
    locksAt: startsAt + PREDICT_SEC,
    endsAt: startsAt + ROUND_SEC,
    clock: event.clock,
  };
  switch (event.kind) {
    case "goal":
      return {
        ...base,
        question: "Next goal — which team scores?",
        options: [
          { value: "FRA", label: "🇫🇷 France" },
          { value: "BRA", label: "🇧🇷 Brazil" },
        ],
        outcome: event.team,
        outcomeLabel: teamName(event.team),
        prices: event.prices,
      };
    case "card":
      return {
        ...base,
        question: "Next card — which side picks it up?",
        options: [
          { value: "FRA", label: "🇫🇷 France" },
          { value: "BRA", label: "🇧🇷 Brazil" },
        ],
        outcome: event.team,
        outcomeLabel: `${teamName(event.team)} (${event.card})`,
        prices: event.prices,
      };
    case "stat":
      return {
        ...base,
        question: `Next ${event.statLabel.toLowerCase()} update — over or under ${event.line}?`,
        options: [
          { value: "OVER", label: `Over ${event.line}` },
          { value: "UNDER", label: `Under ${event.line}` },
        ],
        outcome: event.value > event.line ? "OVER" : "UNDER",
        outcomeLabel: `${event.value} — ${event.value > event.line ? "OVER" : "UNDER"} ${event.line}`,
        prices: event.prices,
      };
  }
}

export function isOpen(round: Round, now: number = nowSec()): boolean {
  return now >= round.startsAt && now < round.locksAt;
}

export function isResolved(qid: number, now: number = nowSec()): boolean {
  return now >= roundFor(qid).locksAt;
}

export function optionLabel(round: Round, value: string): string {
  return round.options.find((o) => o.value === value)?.label ?? value;
}

export function fmtPrices(prices: Record<string, number>): string {
  return Object.entries(prices)
    .map(([k, v]) => `${k} ${v.toFixed(2)}`)
    .join(" · ");
}
