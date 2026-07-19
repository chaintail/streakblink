import Link from "next/link";
import { headers } from "next/headers";
import BlinkClient from "../blink/BlinkClient";
import Scorebug from "../components/Scorebug";
import Icon, { IconName } from "../components/Icon";
import { FINAL_CLUSTER, getLedger, shortWallet } from "@/lib/chain";
import { AWAY, HOME, MatchState, fetchMatchState } from "@/lib/livematch";

// MAINNET_RPC_URL may carry a paid provider's API key (e.g. Helius) --
// never pass that raw URL to the client-rendered BlinkClient, or the key
// leaks into the browser bundle/network tab. The browser instead talks to
// our own same-origin /api/rpc proxy, which relays to the real endpoint
// with the key attached server-side only. @solana/web3.js's Connection
// constructor requires an ABSOLUTE URL (throws "Endpoint URL must start
// with http: or https:" on a bare path) -- must derive the real origin,
// not just pass "/api/rpc" as a relative string.
async function finalRpc(): Promise<string | undefined> {
  if (FINAL_CLUSTER !== "mainnet") return undefined;
  const h = await headers();
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}/api/rpc`;
}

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

type PickStatus = { label: string; icon: IconName; cls: string };

function pickStatus(
  state: MatchState | null,
  goalN: number,
  pick: string
): PickStatus {
  if (!state)
    return { label: "open", icon: "clock", cls: "text-mute" };
  const goal = state.goals.find((g) => g.n === goalN);
  if (!goal) {
    if (state.status === "finished")
      return { label: "void — no such goal", icon: "minus", cls: "text-faint" };
    return { label: "open", icon: "clock", cls: "text-sky" };
  }
  if (goal.team === "UNK")
    return { label: "void — unattributed", icon: "minus", cls: "text-faint" };
  return goal.team === pick
    ? { label: "correct", icon: "check", cls: "text-volt" }
    : { label: "wrong", icon: "cross", cls: "text-live" };
}

export default async function FinalPage() {
  const rpcUrl = await finalRpc();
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
    <main className="rise mx-auto w-full max-w-3xl space-y-10 px-5 pb-20 pt-10 sm:pt-14">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-2 rounded-full border border-live/40 bg-live/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-live">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-live" />
            Live match · real TxLINE data (~60s feed delay)
          </span>
          <span className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
            {FINAL_CLUSTER === "mainnet" ? "Mainnet picks" : "Devnet picks"}
          </span>
        </div>
        <h1 className="text-4xl font-black uppercase tracking-tight text-chalk sm:text-5xl">
          The Final, live
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-mute">
          Spain vs Argentina — 2026 World Cup Final. This market runs on the
          real match: picks are free {FINAL_CLUSTER} transactions, resolution
          comes from the live TxLINE scores feed. If the feed can&apos;t
          attribute a goal, the market voids — no fake wins. The 90-second
          demo game on the home page is separate and stays deterministic.
        </p>
        <p className="max-w-xl text-xs text-faint">
          If the Final goes to a penalty shootout: goal-N markets do not
          extend to shootout kicks — the last goal-N market from
          normal/extra time stays open with no further resolution, and no
          new market opens for penalties.
        </p>
      </div>

      {state ? (
        <Scorebug state={state} />
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-gold/30 bg-gold/5 p-5 text-sm text-gold">
          <Icon name="radio" size={18} className="shrink-0" />
          Live feed unavailable right now — refresh in a moment.
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
            {state && state.status !== "finished"
              ? `Next-goal market — goal #${state.nextGoalN}`
              : "Next-goal market"}
          </h2>
          <span className="font-mono text-[11px] text-faint">0-lamport</span>
        </div>
        <BlinkClient actionPath="/api/actions/final" rpcUrl={rpcUrl} />
      </section>

      <section className="space-y-4">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          Live picks, on-chain
        </h2>
        <p className="text-xs text-faint">
          Your pick is confirmed the moment your wallet shows it — this table
          can take up to 30s to catch up.
        </p>
        {livePicks.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-raise p-5 text-sm text-mute">
            No live picks on-chain yet — be first.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-raise">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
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
                      className="border-b border-white/5 text-chalk last:border-0"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-mute">
                        {shortWallet(p.wallet)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        goal #{p.goalN}
                      </td>
                      <td className="px-4 py-3">
                        {p.pick === HOME.code ? HOME.name : AWAY.name}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`flex items-center gap-1.5 font-mono text-xs ${st.cls}`}
                        >
                          <Icon name={st.icon} size={13} />
                          {st.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs leading-relaxed text-faint">
          Every row is a signed {FINAL_CLUSTER} transaction against the public board —
          same reconstruction as the main leaderboard, separate memo namespace
          (v2, <code>m:&quot;wcfinal&quot;</code>).
        </p>
      </section>

      <section className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link
          href="/live"
          className="flex items-center gap-1.5 text-sky transition-colors hover:text-volt"
        >
          Live 1X2 odds
          <Icon name="arrowUpRight" size={14} />
        </Link>
        <Link
          href="/leaderboard"
          className="flex items-center gap-1.5 text-sky transition-colors hover:text-volt"
        >
          Demo-game leaderboard
          <Icon name="arrowUpRight" size={14} />
        </Link>
      </section>
    </main>
  );
}
