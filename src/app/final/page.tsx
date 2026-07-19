import Link from "next/link";
import BlinkClient from "../blink/BlinkClient";
import { getLedger, shortWallet } from "@/lib/chain";
import { AWAY, HOME, MatchState, fetchMatchState } from "@/lib/livematch";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const metadata = {
  title: "StreakBlink — LIVE World Cup Final",
  description:
    "Predict the next goal of the real 2026 World Cup Final via a Solana Blink — resolved by the live TxLINE feed.",
  openGraph: {
    title: "StreakBlink — LIVE World Cup Final",
    description:
      "Predict the next goal of the real 2026 World Cup Final via a Solana Blink — resolved by the live TxLINE feed (~60s publication delay).",
    images: ["/api/og/final"],
  },
  twitter: {
    card: "summary_large_image",
    title: "StreakBlink — LIVE World Cup Final",
    description:
      "Predict the next goal of the real 2026 World Cup Final via a Solana Blink — resolved by the live TxLINE feed (~60s publication delay).",
    images: ["/api/og/final"],
  },
};

function pickStatus(
  state: MatchState | null,
  goalN: number,
  pick: string
): { label: string; cls: string } {
  if (!state) return { label: "open", cls: "text-slate-400" };
  const goal = state.goals.find((g) => g.n === goalN);
  if (!goal) {
    if (state.status === "finished")
      return { label: "void (no such goal)", cls: "text-slate-500" };
    return { label: "open", cls: "text-sky-300" };
  }
  if (goal.team === "UNK")
    return { label: "void (unattributed)", cls: "text-slate-500" };
  return goal.team === pick
    ? { label: "✓ correct", cls: "text-emerald-300 font-semibold" }
    : { label: "✗ wrong", cls: "text-rose-300" };
}

export default async function FinalPage() {
  let state: MatchState | null = null;
  try {
    state = await fetchMatchState();
  } catch {
    /* feed card shows unavailable */
  }
  let livePicks: Awaited<ReturnType<typeof getLedger>>["livePicks"] = [];
  try {
    livePicks = (await getLedger()).livePicks;
  } catch {
    /* table shows empty-state */
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 space-y-8">
      <div className="space-y-2">
        <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← StreakBlink
        </Link>
        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 px-3 py-1">
            LIVE MATCH · REAL TxLINE DATA (~60s feed delay)
          </span>
        </div>
        <h1 className="text-4xl font-extrabold text-white">
          🏆 The Final, live
        </h1>
        <p className="text-sm text-slate-400">
          Spain vs Argentina — 2026 World Cup Final. This market runs on the
          real match: picks are devnet transactions, resolution comes from the
          live TxLINE scores feed. If the feed can&apos;t attribute a goal, the
          market voids — no fake wins. The 90-second demo game on the home page
          is separate and stays deterministic.
        </p>
      </div>

      {state ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 flex items-center justify-between">
          <div className="text-center flex-1">
            <div className="text-xs text-slate-400">🇪🇸 {HOME.name}</div>
            <div className="text-5xl font-black text-white mt-1">
              {state.score.esp}
            </div>
          </div>
          <div className="text-center px-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">
              {state.status === "pre"
                ? "kickoff 3:00 PM ET"
                : state.status === "finished"
                  ? "full time"
                  : "in progress"}
            </div>
            <div className="text-2xl text-slate-300 mt-1">–</div>
            <div className="text-xs text-slate-500 mt-1">
              next: goal #{state.nextGoalN}
            </div>
          </div>
          <div className="text-center flex-1">
            <div className="text-xs text-slate-400">🇦🇷 {AWAY.name}</div>
            <div className="text-5xl font-black text-white mt-1">
              {state.score.arg}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 text-amber-200 text-sm">
          Live feed unavailable right now — refresh in a moment.
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Tap the live Blink</h2>
        <BlinkClient actionPath="/api/actions/final" />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Live picks (on-chain)</h2>
        {livePicks.length === 0 ? (
          <p className="text-sm text-slate-400">
            No live picks on-chain yet — be first.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white/5 text-slate-400 text-left">
                  <th className="px-4 py-3 font-medium">Wallet</th>
                  <th className="px-4 py-3 font-medium">Market</th>
                  <th className="px-4 py-3 font-medium">Pick</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {livePicks.map((p) => {
                  const st = pickStatus(state, p.goalN, p.pick);
                  return (
                    <tr
                      key={p.signature}
                      className="border-t border-white/5 text-slate-200"
                    >
                      <td className="px-4 py-3 font-mono">
                        {shortWallet(p.wallet)}
                      </td>
                      <td className="px-4 py-3">goal #{p.goalN}</td>
                      <td className="px-4 py-3">
                        {p.pick === HOME.code ? "🇪🇸 Spain" : "🇦🇷 Argentina"}
                      </td>
                      <td className={`px-4 py-3 ${st.cls}`}>{st.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-slate-500">
          Every row is a signed devnet transaction against the public board —
          same reconstruction as the main leaderboard, separate memo namespace
          (v2, <code>m:&quot;wcfinal&quot;</code>).
        </p>
      </section>

      <section className="flex flex-wrap gap-3 text-sm">
        <Link href="/live" className="text-emerald-300 hover:text-emerald-200">
          📡 live 1X2 odds
        </Link>
        <Link href="/leaderboard" className="text-indigo-400 hover:text-indigo-300">
          🏆 demo-game leaderboard
        </Link>
      </section>
    </main>
  );
}
