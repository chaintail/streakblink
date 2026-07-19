"use client";

import { useEffect, useState } from "react";
import { FIXTURE } from "@/lib/fixture";
import { PREDICT_SEC, ROUND_SEC } from "@/lib/replay";
import Icon, { IconName } from "./Icon";

type ActionState = {
  title: string;
  description: string;
  disabled?: boolean;
  links?: { actions: { label: string; href: string }[] };
};

// The action metadata (titles, option labels) carries emoji for wallet /
// dial.to rendering. In OUR UI they are stripped at the display layer —
// the bytes the API serves never change.
const EMOJI =
  /[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0E}\u{FE0F}]/gu;

function strip(s: string): string {
  return s
    .replace(EMOJI, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n /g, "\n")
    .trim();
}

type Phase =
  | { kind: "open"; secsLeft: number; at: number }
  | { kind: "locked"; result: string | null; secsLeft: number; at: number };

// Round timing is only published inside the description text — parse the
// same numbers the Blink shows, never invent our own.
function parsePhase(s: ActionState): Phase | null {
  const open = /closes in (\d+)s/.exec(s.description);
  if (open && !s.disabled)
    return { kind: "open", secsLeft: Number(open[1]), at: Date.now() };
  const locked =
    /is locked — result: (.+?)\.\s*Next question opens in (\d+)s/.exec(
      s.description
    );
  if (locked)
    return {
      kind: "locked",
      result: locked[1],
      secsLeft: Number(locked[2]),
      at: Date.now(),
    };
  const opensIn = /opens in (\d+)s/.exec(s.description);
  if (opensIn)
    return {
      kind: "locked",
      result: null,
      secsLeft: Number(opensIn[1]),
      at: Date.now(),
    };
  return null;
}

const STEPS: { icon: IconName; label: string }[] = [
  { icon: "target", label: "Call it" },
  { icon: "lock", label: "Locked" },
  { icon: "check", label: "Result" },
];

export default function RoundModule() {
  const [state, setState] = useState<ActionState | null>(null);
  const [phase, setPhase] = useState<Phase | null>(null);
  const [origin, setOrigin] = useState("");
  const [now, setNow] = useState(0);

  useEffect(() => {
    setOrigin(window.location.origin);
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/actions/predict", { cache: "no-store" });
        const json = (await res.json()) as ActionState;
        if (!alive) return;
        setState(json);
        setPhase(parsePhase(json));
      } catch {
        /* retry on next tick */
      }
    };
    load();
    const t = setInterval(load, 5000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  // local clock for the countdown bar between polls
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const actionUrl = `${origin}/api/actions/predict`;
  const dialTo = `https://dial.to/?action=${encodeURIComponent(
    `solana-action:${actionUrl}`
  )}&cluster=devnet`;

  if (!state) {
    return (
      <div className="animate-pulse rounded-2xl border border-white/10 bg-raise p-6">
        <div className="h-3 w-28 rounded bg-white/10" />
        <div className="mt-4 h-7 w-3/4 rounded bg-white/10" />
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="h-14 rounded-xl bg-white/10" />
          <div className="h-14 rounded-xl bg-white/10" />
        </div>
      </div>
    );
  }

  const isOpen = phase?.kind === "open";
  const windowSec = isOpen ? PREDICT_SEC : ROUND_SEC - PREDICT_SEC;
  const remaining = phase
    ? Math.max(phase.secsLeft - (now - phase.at) / 1000, 0)
    : 0;
  const pct = phase ? Math.min(remaining / windowSec, 1) : 0;
  const activeStep = isOpen ? 0 : 2;

  const question = strip(state.title).replace(/^StreakBlink\s*—\s*/, "");

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-raise">
      {/* state-machine rail */}
      <div className="flex items-center border-b border-white/10 px-4 py-3 sm:px-6">
        {STEPS.map((s, i) => {
          const done = i < activeStep;
          const active = i === activeStep;
          return (
            <div key={s.label} className="flex flex-1 items-center last:flex-none">
              <span
                className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] ${
                  active ? "text-volt" : done ? "text-mute" : "text-faint"
                }`}
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full border ${
                    active
                      ? "border-volt bg-volt/10"
                      : done
                        ? "border-white/25"
                        : "border-white/10"
                  }`}
                >
                  <Icon name={s.icon} size={12} />
                </span>
                <span className="hidden sm:inline">{s.label}</span>
              </span>
              {i < STEPS.length - 1 && (
                <span
                  className={`mx-3 h-px flex-1 ${done ? "bg-volt/60" : "bg-white/10"}`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-5 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {isOpen ? (
            <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-volt">
              <span className="pulse-dot h-2 w-2 rounded-full bg-volt" />
              Window open
            </span>
          ) : (
            <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-mute">
              <Icon name="lock" size={13} />
              Round locked
            </span>
          )}
          <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold">
            {FIXTURE.label}
          </span>
        </div>

        <h3 className="text-2xl font-extrabold tracking-tight text-chalk sm:text-3xl">
          {question}
        </h3>

        {/* window countdown */}
        {phase && (
          <div className="space-y-1.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
              <div
                className={`bar-ease h-full rounded-full ${
                  isOpen ? "bg-volt" : "bg-white/30"
                }`}
                style={{ width: `${pct * 100}%` }}
              />
            </div>
            <div className="flex justify-between font-mono text-[11px] tabular-nums text-mute">
              <span>
                {isOpen
                  ? `picks close in ${Math.ceil(remaining)}s`
                  : phase.kind === "locked" && phase.result
                    ? `result: ${phase.result}`
                    : "resolving"}
              </span>
              <span>
                {isOpen ? `${ROUND_SEC}s rounds` : `next round in ${Math.ceil(remaining)}s`}
              </span>
            </div>
          </div>
        )}

        {/* options → dial.to, identical wiring to the original */}
        {isOpen && state.links?.actions ? (
          <div className="grid grid-cols-2 gap-3">
            {state.links.actions.map((a) => (
              <a
                key={a.href}
                href={dialTo}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-center gap-2 rounded-xl border border-volt/35 bg-volt/10 px-4 py-4 text-center text-sm font-bold text-volt transition-all hover:border-volt hover:bg-volt hover:text-ink active:scale-[0.98]"
              >
                {strip(a.label)}
                <Icon
                  name="arrowUpRight"
                  size={15}
                  className="opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-raise2 px-4 py-4">
            <Icon name="lock" size={16} className="shrink-0 text-mute" />
            <p className="text-sm text-mute">
              {phase?.kind === "locked" && phase.result ? (
                <>
                  Result:{" "}
                  <span className="font-semibold text-chalk">{phase.result}</span>
                  {" — "}next question opens shortly.
                </>
              ) : (
                "This round is locked — the next question opens shortly."
              )}
            </p>
          </div>
        )}

        <p className="whitespace-pre-line font-mono text-[11px] leading-relaxed text-faint">
          {strip(state.description)}
        </p>

        <p className="text-[11px] text-faint">
          Buttons open this Blink in the dial.to inspector (devnet) — the same
          endpoint a wallet or feed unfurls natively.
        </p>
      </div>
    </div>
  );
}
