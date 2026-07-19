import Link from "next/link";
import RoundModule from "./components/RoundModule";
import Ticker from "./components/Ticker";
import Icon, { IconName } from "./components/Icon";
import { FINAL_CLUSTER } from "@/lib/chain";

const STEPS: { icon: IconName; t: string; d: string }[] = [
  {
    icon: "target",
    t: "Tap in the feed",
    d: "The Blink unfurls wherever links unfurl. Pick a side — one tap, no app, no install. The feed is the venue.",
  },
  {
    icon: "wallet",
    t: "Sign on devnet",
    d: "Your pick is a real Solana transaction: a 0-lamport SPL memo referencing the public board account. That memo IS the database.",
  },
  {
    icon: "bolt",
    t: "Streak grows",
    d: "The fixture resolves the round. Call it right and the streak ticks up — then share your card straight back into the feed.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-20">
      {/* hero */}
      <section className="rise pt-12 sm:pt-16">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-volt">
          World Cup prediction Blinks · Solana devnet
        </p>
        <h1 className="mt-4 text-[15vw] font-black uppercase leading-[0.92] tracking-tight text-chalk sm:text-7xl md:text-8xl">
          Call the
          <br />
          <span className="text-volt">next one.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-mute">
          Predict the next match event{" "}
          <span className="font-semibold text-chalk">
            without leaving your social feed
          </span>
          . Tap a Blink, sign a devnet transaction, and your streak lives
          on-chain.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/final"
            className="flex items-center gap-2 rounded-xl bg-volt px-6 py-3.5 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="pulse-dot h-2 w-2 rounded-full bg-ink" />
            The Final — live market
          </Link>
          <a
            href="#live-round"
            className="flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-chalk transition-colors hover:border-volt/60 hover:text-volt"
          >
            Play the demo round
            <Icon name="arrowRight" size={15} />
          </a>
        </div>
      </section>

      {/* live round */}
      <section id="live-round" className="rise rise-1 mt-14 scroll-mt-20 space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
            On air right now
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-faint">
            90s rounds
          </span>
        </div>
        <RoundModule />
      </section>

      <div className="rise rise-2 mt-14">
        <Ticker
          items={[
            "Synthetic fixture — recorded TxLINE-shaped replay",
            "New question every 90 seconds",
            "Free predictions — no stakes, no payouts",
            "Picks are 0-lamport devnet memos",
            "No database — the chain is the ledger",
          ]}
        />
      </div>

      {/* how it works */}
      <section className="rise rise-2 mt-14 space-y-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          How it works
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li
              key={s.t}
              className="group rounded-2xl border border-white/10 bg-raise p-5 transition-colors hover:border-volt/40"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-volt/30 bg-volt/10 text-volt">
                  <Icon name={s.icon} size={17} />
                </span>
                <span className="font-mono text-xs text-faint">0{i + 1}</span>
              </div>
              <div className="mt-4 font-bold text-chalk">{s.t}</div>
              <p className="mt-2 text-sm leading-relaxed text-mute">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* the Final — live band */}
      <section className="rise rise-3 mt-14">
        <Link
          href="/final"
          className="group flex flex-col gap-4 overflow-hidden rounded-2xl border border-live/30 bg-raise p-6 transition-colors hover:border-live/60 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-live">
              <span className="pulse-dot h-2 w-2 rounded-full bg-live" />
              Live match · real TxLINE data (~60s feed delay)
            </div>
            <div className="mt-2 text-2xl font-extrabold text-chalk">
              Spain vs Argentina — who scores the next goal of the Final?
            </div>
            <p className="mt-1 text-sm text-mute">
              Real match, real feed, {FINAL_CLUSTER} picks. Separate from the
              synthetic demo game.
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-2 rounded-xl border border-live/40 px-5 py-3 text-sm font-bold text-live transition-colors group-hover:bg-live group-hover:text-ink">
            Open the market
            <Icon name="arrowRight" size={15} />
          </span>
        </Link>
      </section>

      {/* honesty */}
      <section className="rise rise-3 mt-14 space-y-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          What&apos;s real, what&apos;s replayed
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-raise p-6">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-volt">
              <Icon name="chain" size={14} />
              Real
            </div>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              Every prediction is a signed Solana transaction — devnet for
              the demo game, {FINAL_CLUSTER} for the live Final. Streaks and
              the leaderboard are reconstructed purely from chain history
              against one public board account — nothing else. There is no
              database.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-raise p-6">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
              <Icon name="radio" size={14} />
              Replayed
            </div>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              Demo match events come from a recorded, TxLINE-shaped synthetic
              fixture on a compressed 90-second loop — labeled SYNTHETIC
              everywhere it appears. A live TxLINE stream plugs in at one seam
              and nothing downstream changes; the Final market already runs on
              it.
            </p>
          </div>
        </div>
      </section>

      {/* destinations */}
      <section className="rise rise-3 mt-14 grid gap-3 sm:grid-cols-3">
        {[
          {
            href: "/leaderboard",
            icon: "trophy" as IconName,
            t: "Streak board",
            d: "Every wallet, ranked from chain state.",
          },
          {
            href: "/live",
            icon: "chart" as IconName,
            t: "Live odds",
            d: "TxLINE consensus 1X2, ~60s delay.",
          },
          {
            href: "/blink",
            icon: "share" as IconName,
            t: "The Blink",
            d: "Dialect's renderer, pointed at our action.",
          },
        ].map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group rounded-2xl border border-white/10 bg-raise p-5 transition-colors hover:border-volt/40"
          >
            <div className="flex items-center justify-between">
              <Icon name={c.icon} size={18} className="text-volt" />
              <Icon
                name="arrowUpRight"
                size={15}
                className="text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-volt"
              />
            </div>
            <div className="mt-3 font-bold text-chalk">{c.t}</div>
            <p className="mt-1 text-sm text-mute">{c.d}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
