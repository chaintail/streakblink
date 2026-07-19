import { AWAY, HOME, MatchState } from "@/lib/livematch";
import Icon from "./Icon";

// Broadcast scorebug — the match as a TV desk element: header strip with
// status, giant tabular score slabs, footer strip with feed provenance.
export default function Scorebug({ state }: { state: MatchState }) {
  // This feed's raw gameState string is unreliable (stays "scheduled" the
  // whole match on the real TxLINE dialect -- see livematch.ts) -- never
  // echo it, derive the label from the already-corrected status instead.
  const status =
    state.status === "live"
      ? { icon: null, label: "In progress", live: true }
      : state.status === "finished"
        ? { icon: "whistle" as const, label: "Full time", live: false }
        : state.status === "pre"
          ? { icon: "clock" as const, label: "Kickoff 3:00 PM ET", live: false }
          : { icon: "clock" as const, label: "Unknown", live: false };

  return (
    <section
      aria-label="Match score"
      className="overflow-hidden rounded-2xl border border-white/10 bg-raise"
    >
      {/* header strip */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 sm:px-6">
        <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em]">
          {status.live ? (
            <>
              <span className="pulse-dot h-2 w-2 rounded-full bg-live" />
              <span className="text-live">{status.label}</span>
            </>
          ) : (
            <>
              <Icon name={status.icon ?? "clock"} size={14} className="text-mute" />
              <span className="text-mute">{status.label}</span>
            </>
          )}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
          2026 World Cup Final
        </span>
      </div>

      {/* score slabs */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center px-4 py-7 sm:px-8">
        <TeamSlab code={HOME.code} name={HOME.name} score={state.score.esp} />
        <div className="px-3 text-center sm:px-6">
          <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">
            {state.status === "finished"
              ? "final score"
              : `next: goal #${state.nextGoalN}`}
          </div>
          <div className="mt-1 h-px w-10 bg-white/15 sm:w-16" />
        </div>
        <TeamSlab code={AWAY.code} name={AWAY.name} score={state.score.arg} right />
      </div>

      {/* provenance strip */}
      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-faint sm:px-6">
        <span>TxLINE scores feed</span>
        <span>~60s publication delay</span>
      </div>
    </section>
  );
}

function TeamSlab({
  code,
  name,
  score,
  right = false,
}: {
  code: string;
  name: string;
  score: number;
  right?: boolean;
}) {
  return (
    <div className={right ? "text-right" : ""}>
      <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
        {code}
        <span className="ml-2 hidden text-faint sm:inline">{name}</span>
      </div>
      <div className="mt-1 text-6xl font-black tabular-nums leading-none text-chalk sm:text-7xl">
        {score}
      </div>
    </div>
  );
}
