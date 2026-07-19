import Link from "next/link";
import { fetchLiveOdds } from "@/lib/txline";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "StreakBlink — live TxLINE feed",
  description:
    "Verified live TxLINE ingestion (free tier) through the same seam the demo fixture flows through.",
};

export default async function LivePage() {
  const live = await fetchLiveOdds();

  return (
    <main className="mx-auto max-w-2xl px-6 py-14 space-y-8">
      <div className="space-y-2">
        <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← StreakBlink
        </Link>
        <h1 className="text-4xl font-extrabold text-white">📡 Live TxLINE</h1>
        <p className="text-sm text-slate-400">
          Real TxLINE data, ingested live through the same{" "}
          <code className="text-indigo-300">FixtureEvent</code> seam the demo
          fixture flows through. Free-tier feed — prices publish on a ~60s
          delay. The prediction game itself runs on the deterministic recorded
          fixture so rounds stay reproducible for judging.
        </p>
      </div>

      {live ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-300 font-medium">
              LIVE — TxLINE consensus (demargined stable price)
            </span>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">
              {live.home} vs {live.away}
            </div>
            <div className="text-sm text-slate-400 mt-1">
              {live.competition} · kickoff{" "}
              {new Date(live.kickoff).toISOString().replace("T", " ").slice(0, 16)}{" "}
              UTC · fixture #{live.fixtureId}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {(
              [
                [live.home, live.prices.home, live.impliedPct.home],
                ["Draw", live.prices.draw, live.impliedPct.draw],
                [live.away, live.prices.away, live.impliedPct.away],
              ] as const
            ).map(([label, price, pct]) => (
              <div
                key={label}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div className="text-xs text-slate-400">{label}</div>
                <div className="text-3xl font-extrabold text-amber-300 mt-1">
                  {price.toFixed(2)}
                </div>
                <div className="text-xs text-slate-500 mt-1">{pct}%</div>
              </div>
            ))}
          </div>
          <div className="text-xs text-slate-500">
            price message{" "}
            {new Date(live.priceTs).toISOString().replace("T", " ").slice(0, 19)}
            Z · fetched{" "}
            {new Date(live.fetchedAt).toISOString().replace("T", " ").slice(0, 19)}
            Z · refresh for the latest batch
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 text-amber-200 text-sm">
          Live feed unavailable right now (token not configured, or the
          free-tier window returned no consensus line). The demo fixture keeps
          running regardless — that&apos;s the point of the seam.
        </div>
      )}

      <p className="text-xs text-slate-500">
        Adapter: <code>src/lib/txline.ts</code> — guest JWT + api-token headers,
        odds snapshot with <code>asOf</code>, consensus bookmaker filter,
        prices ×1000 → decimal. Swap-in for the recorded fixture is one
        normalization step.
      </p>
    </main>
  );
}
