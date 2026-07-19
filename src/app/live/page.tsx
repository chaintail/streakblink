import Icon from "../components/Icon";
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
    <main className="rise mx-auto w-full max-w-3xl space-y-8 px-5 pb-20 pt-10 sm:pt-14">
      <div className="space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-volt">
          Live TxLINE
        </p>
        <h1 className="text-4xl font-black uppercase tracking-tight text-chalk sm:text-5xl">
          The odds wire
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-mute">
          Real TxLINE data, ingested live through the same{" "}
          <code className="text-sky">FixtureEvent</code> seam the demo fixture
          flows through. Free-tier feed — prices publish on a ~60s delay. The
          prediction game itself runs on the deterministic recorded fixture so
          rounds stay reproducible for judging.
        </p>
      </div>

      {live ? (
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-raise">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5 sm:px-6">
            <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-volt">
              <span className="pulse-dot h-2 w-2 rounded-full bg-volt" />
              Live — TxLINE consensus
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              demargined stable price
            </span>
          </div>

          <div className="space-y-1 px-4 py-5 sm:px-6">
            <div className="text-2xl font-extrabold text-chalk">
              {live.home} vs {live.away}
            </div>
            <div className="font-mono text-xs text-faint">
              {live.competition} · kickoff{" "}
              {new Date(live.kickoff).toISOString().replace("T", " ").slice(0, 16)}{" "}
              UTC · fixture #{live.fixtureId}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-px border-y border-white/10 bg-white/10">
            {(
              [
                [live.home, live.prices.home, live.impliedPct.home],
                ["Draw", live.prices.draw, live.impliedPct.draw],
                [live.away, live.prices.away, live.impliedPct.away],
              ] as const
            ).map(([label, price, pct]) => (
              <div key={label} className="bg-raise px-3 py-5 text-center sm:px-4">
                <div className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                  {label}
                </div>
                <div className="mt-2 text-3xl font-black tabular-nums text-volt sm:text-4xl">
                  {price.toFixed(2)}
                </div>
                <div className="mx-auto mt-3 h-1 max-w-24 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-volt/70"
                    style={{ width: `${Math.min(Number(pct), 100)}%` }}
                  />
                </div>
                <div className="mt-1.5 font-mono text-[11px] tabular-nums text-faint">
                  {pct}%
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-faint sm:px-6">
            price message{" "}
            {new Date(live.priceTs).toISOString().replace("T", " ").slice(0, 19)}
            Z · fetched{" "}
            {new Date(live.fetchedAt).toISOString().replace("T", " ").slice(0, 19)}
            Z · refresh for the latest batch
          </div>
        </section>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold/5 p-5 text-sm text-gold">
          <Icon name="radio" size={18} className="mt-0.5 shrink-0" />
          <p>
            Live feed unavailable right now (token not configured, or the
            free-tier window returned no consensus line). The demo fixture
            keeps running regardless — that&apos;s the point of the seam.
          </p>
        </div>
      )}

      <p className="text-xs leading-relaxed text-faint">
        Adapter: <code>src/lib/txline.ts</code> — guest JWT + api-token
        headers, odds snapshot with <code>asOf</code>, consensus bookmaker
        filter, prices ×1000 → decimal. Swap-in for the recorded fixture is one
        normalization step.
      </p>
    </main>
  );
}
