import Link from "next/link";
import Icon, { IconName } from "../components/Icon";
import { BOARD, FINAL_CLUSTER } from "@/lib/chain";

export const metadata = {
  title: "StreakBlink — the story",
  description:
    "How StreakBlink works, and what happened during the real 2026 World Cup Final: a live devnet-to-mainnet pivot, two bugs caught and fixed on air, no database — just one Solana account and one RPC call.",
  openGraph: {
    title: "StreakBlink — the story",
    description:
      "A prediction market that lives inside a Solana Blink. No database — the leaderboard is one getSignaturesForAddress call. Here's what happened when it ran live against the real World Cup Final.",
    images: ["/story/hero.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "StreakBlink — the story",
    description:
      "A prediction market that lives inside a Solana Blink. No database — the leaderboard is one getSignaturesForAddress call.",
    images: ["/story/hero.png"],
  },
};

const PRE_KICKOFF_SIG =
  "4DJfxwJomod1wuvxKDjq8WD6mRjeq7JZtEpXHycmvUmXrVCqCGq5DrvYNMZZtkfxMfoPm8V3NDsZSjLNAfRt26TX";
const HALFTIME_MAINNET_SIG =
  "61qFdsQYWjMDqonLrky7hGwG7v1WbSRWi6thg6eYdiPctqRpsyhnaMnUuzVjK8Nx969goV68fcFfqQPBrUiFqDzs";

const STEPS: { icon: IconName; t: string; d: string }[] = [
  {
    icon: "target",
    t: "1. Tap in the feed",
    d: "A Blink unfurls wherever a link would — X, Telegram, dial.to. “Next goal: Spain or Argentina?” Tap a side. No app, no install, no new tab.",
  },
  {
    icon: "wallet",
    t: "2. Sign a 0-lamport transfer + memo",
    d: "The wallet you already have signs one transaction: a 0-lamport transfer to a single public board account, carrying an SPL memo — { qid, pick, wallet } — as its only payload.",
  },
  {
    icon: "chain",
    t: "3. The chain is the whole database",
    d: "Every pick references the same board account, so one getSignaturesForAddress(BOARD) call discovers the entire prediction history. Streaks and the leaderboard are computed from that — live, from nothing else.",
  },
];

export default function StoryPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-24">
      {/* ============ HERO ============ */}
      <section className="rise relative -mx-5 overflow-hidden sm:mx-0 sm:rounded-3xl sm:border sm:border-white/10">
        <img
          src="/story/hero.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/10" />
        <div className="relative px-6 py-16 sm:px-12 sm:py-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-volt">
            The StreakBlink story · Solana Blinks World Cup Hackathon
          </p>
          <h1 className="mt-4 max-w-2xl text-[12vw] font-black uppercase leading-[0.95] tracking-tight text-chalk sm:text-6xl md:text-7xl">
            Predictions where the fans already are.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-mute">
            No app. No login. No database. Just a Blink in a social feed, a
            0-lamport Solana transaction, and a leaderboard rebuilt live from
            chain history alone — <span className="text-chalk font-semibold">
            tested for real, live, against today&apos;s World Cup Final.
            </span>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/final"
              className="flex items-center gap-2 rounded-xl bg-volt px-6 py-3.5 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span className="pulse-dot h-2 w-2 rounded-full bg-ink" />
              See the live market
            </Link>
            <a
              href="#today"
              className="flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-chalk transition-colors hover:border-volt/60 hover:text-volt"
            >
              What happened today
              <Icon name="arrowRight" size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* ============ WHAT / WHY ============ */}
      <section className="rise rise-1 mt-16 space-y-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          What it is
        </h2>
        <p className="max-w-3xl text-xl leading-relaxed text-chalk">
          Every prediction product makes fans come to it — an app, a site, a
          login. The World Cup&apos;s actual attention surface is the social
          feed, mid-match. StreakBlink puts the market{" "}
          <span className="text-volt font-semibold">inside the feed</span>{" "}
          as a Solana Action: a fan sees the question, taps, signs with the
          wallet they already have, and is back to scrolling in five seconds.
          Call it right and a streak grows — on-chain, provably, with nothing
          to install.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <FactCard
            icon="bolt"
            t="0 lamports per pick"
            d="Every prediction is a real signed transaction — value transferred is zero. The memo is the payload, not the money."
          />
          <FactCard
            icon="chain"
            t="1 RPC call, 1 account"
            d="getSignaturesForAddress on one public board account reconstructs every pick, every streak, the whole leaderboard."
          />
          <FactCard
            icon="lock"
            t="Free predictions, always"
            d="No stakes, no payouts, no wagering — streaks are bragging rights, not money. That's true in the demo and in the live Final."
          />
        </div>
      </section>

      {/* ============ ARCHITECTURE ============ */}
      <section className="rise rise-2 mt-16 space-y-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          How it works — no database, on purpose
        </h2>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-raise">
          <img
            src="/story/architecture.png"
            alt="Three connected nodes representing a feed tap, a signed transaction, and a single chain account that the whole leaderboard is derived from."
            className="w-full object-cover"
          />
        </div>
        <ol className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li
              key={s.t}
              className="rounded-2xl border border-white/10 bg-raise p-5"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-volt/30 bg-volt/10 text-volt">
                <Icon name={s.icon} size={17} />
              </span>
              <div className="mt-4 font-bold text-chalk">{s.t}</div>
              <p className="mt-2 text-sm leading-relaxed text-mute">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="rounded-2xl border border-white/10 bg-raise p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-volt">
            <Icon name="chain" size={14} />
            The board account — the entire database, in one address
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
            This is the actual public account every StreakBlink prediction
            references. Anyone can independently recompute every streak from
            it — the leaderboard is a pure function of public chain data, not
            something we could fake even if we wanted to.
          </p>
          <div className="mt-4 break-all rounded-xl border border-white/10 bg-black/30 px-4 py-3 font-mono text-sm text-chalk">
            {BOARD.toBase58()}
          </div>
        </div>
      </section>

      {/* ============ TODAY — THE DIFFERENTIATOR ============ */}
      <section id="today" className="rise rise-3 mt-16 scroll-mt-20 space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-2 rounded-full bg-live/15 border border-live/30 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-live">
            <span className="pulse-dot h-2 w-2 rounded-full bg-live" />
            Live, today
          </span>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
            2026 World Cup Final · Spain vs Argentina
          </h2>
        </div>
        <p className="max-w-3xl text-lg leading-relaxed text-chalk">
          This is the part a demo can&apos;t fake: today we ran the Final
          market against the real match, on the real free-tier TxLINE feed —
          and it did not go perfectly the first time. Here&apos;s exactly
          what happened, with the receipts.
        </p>

        {/* Timeline */}
        <ol className="space-y-4">
          <TimelineItem
            icon="clock"
            label="Pre-kickoff · devnet"
            title="First tap, before kickoff — devnet"
            body={
              <>
                The Final market started life on Solana{" "}
                <span className="text-chalk">devnet</span>, same as the demo
                game. A real signed transaction, verifiable on-chain right
                now:
              </>
            }
            sig={PRE_KICKOFF_SIG}
            cluster="devnet"
          />
          <TimelineItem
            icon="radio"
            label="~kickoff · bug #1"
            title="Bug found live: the status field lied"
            body={
              <>
                The live TxLINE feed&apos;s <code>GameState</code> field
                stayed <code>&quot;scheduled&quot;</code> for the entire
                match — it never once said the game had started. Caught
                during the actual live event, not in a test. The real signal
                turned out to be a different field, <code>StatusId</code>:{" "}
                <code>1</code> = pre-kickoff, <code>2</code> = live,{" "}
                <code>3</code> = halftime — confirmed against the real
                1→2 transition at the real kickoff whistle, and fixed on the
                spot.
              </>
            }
          />
          <TimelineItem
            icon="cross"
            label="Live · bug #2"
            title="Bug found live: a false-positive goal"
            body={
              <>
                The goal-detection logic matched any Action string containing{" "}
                <code>&quot;goal&quot;</code> — which briefly caught{" "}
                <code>&quot;goal_kick&quot;</code>, a routine goalkeeper
                restart, not a score. That false positive voided a real
                prediction for a moment before it was caught and excluded
                with a targeted fix, live, mid-match.
              </>
            }
          />
          <TimelineItem
            icon="bolt"
            label="Halftime · the pivot"
            title="Halftime: devnet to real mainnet, live"
            body={
              <>
                At halftime the Final market moved from devnet to real Solana{" "}
                <span className="text-volt font-semibold">mainnet</span> —
                an architectural decision made and shipped during the event
                itself, not planned weeks in advance. The first tap to work
                end-to-end on the new cluster:
              </>
            }
            sig={HALFTIME_MAINNET_SIG}
            cluster="mainnet"
          />
        </ol>

        {/* pivot visual */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-raise">
          <img
            src="/story/pivot.png"
            alt="A signal line shifting from a dim cool tone to a bright lime tone at a central pivot point, representing the live devnet-to-mainnet switch at halftime."
            className="w-full object-cover"
          />
        </div>

        {/* real user artifact */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-raise">
          <img
            src="/story/liam-pick-real.png"
            alt="A screenshot of the live picks table on /final, showing a real wallet's real Spain pick on the mainnet goal market, status open."
            className="w-full object-cover"
          />
          <p className="border-t border-white/10 px-6 py-3 text-xs leading-relaxed text-faint">
            Not a staged screenshot — the project owner tapped this pick live
            from his own phone wallet during the match, real mainnet
            transaction, and it&apos;s reconstructed on this page the same
            way every other row is: straight from chain history.
          </p>
        </div>

        {/* current state */}
        <div className="rounded-2xl border border-white/10 bg-raise p-6">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-mute">
            <Icon name="clock" size={14} />
            Score at time of writing — 4:58 PM ET, July 19, 2026
          </div>
          <p className="mt-3 text-sm leading-relaxed text-mute">
            Spain 0 – 0 Argentina, in progress. We&apos;re reporting this
            honestly rather than inventing a result: check{" "}
            <Link href="/final" className="text-volt hover:underline">
              the live market
            </Link>{" "}
            for the current score — it updates from the same real feed this
            page describes.
          </p>
        </div>

        <p className="max-w-3xl text-sm leading-relaxed text-mute">
          Every pick on the Final market is a real {FINAL_CLUSTER}{" "}
          transaction right now. If the feed can&apos;t attribute a goal
          cleanly, the market voids — no fake wins, ever.
        </p>
      </section>

      {/* ============ REDESIGN ============ */}
      <section className="rise mt-16 space-y-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          Shipped live, too: the redesign
        </h2>
        <p className="max-w-3xl text-lg leading-relaxed text-chalk">
          The UI you&apos;re looking at — &quot;broadcast desk at night&quot;
          — replaced an earlier, rougher vibe-coded version, rebuilt and
          shipped during the same live event as the mainnet pivot above. Same
          data, same chain wiring, same honesty rails — a scoreboard-grade
          interface instead of a first draft.
        </p>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-raise">
          <img
            src="/story/redesign.png"
            alt="A split composition: scattered chaotic mismatched shapes on one side representing the earlier interface, a single precise ordered square on the other representing the broadcast-desk redesign."
            className="w-full object-cover"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 text-sm text-mute">
          <div className="rounded-2xl border border-white/10 bg-raise p-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
              Before
            </span>
            <p className="mt-2 leading-relaxed">
              Default-feeling scaffolding, no consistent type or color
              system, emoji standing in for iconography.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-raise p-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-volt">
              After — &quot;broadcast desk at night&quot;
            </span>
            <p className="mt-2 leading-relaxed">
              One dark night-turf palette, one lime accent, tabular mono for
              every number, a bespoke 17-glyph icon set, motion reserved for
              live state. The data and chain wiring underneath never changed.
            </p>
          </div>
        </div>
      </section>

      {/* ============ HONESTY RECAP ============ */}
      <section className="rise mt-16 space-y-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          Real vs. simulated — stated plainly
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-raise p-6">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-volt">
              <Icon name="chain" size={14} />
              Real
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-mute">
              <li>Every prediction — a signed Solana transaction, always.</li>
              <li>
                The Final market — real Spain vs Argentina data from the
                live TxLINE feed, on devnet pre-kickoff and{" "}
                <span className="text-chalk">mainnet from halftime on</span>.
              </li>
              <li>
                The leaderboard — 100% reconstructed from chain history,
                zero database, for both the demo game and the Final.
              </li>
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-raise p-6">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
              <Icon name="radio" size={14} />
              Simulated
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-mute">
              <li>
                The 90-second demo game — a recorded, TxLINE-shaped synthetic
                fixture on a compressed loop, labeled SYNTHETIC everywhere it
                appears. Always devnet.
              </li>
              <li>
                Nothing about the Final market&apos;s score or feed is
                simulated — only the demo game&apos;s match events are.
              </li>
            </ul>
          </div>
        </div>
        <p className="max-w-2xl text-xs leading-relaxed text-faint">
          No stakes, no wagering, no payouts anywhere in this product — the
          demo game and the live Final both run on free predictions only.
        </p>
      </section>

      {/* ============ CLOSING ============ */}
      <section className="rise mt-16 flex flex-col items-start gap-4 rounded-2xl border border-white/10 bg-raise p-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-2xl font-extrabold text-chalk">
            Try the live market yourself.
          </div>
          <p className="mt-1 text-sm text-mute">
            Same Blink, same chain, same honesty rails — no install required.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/final"
            className="flex items-center gap-2 rounded-xl bg-volt px-6 py-3.5 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Open the Final market
            <Icon name="arrowRight" size={15} />
          </Link>
          <a
            href="https://github.com/0xPulsePlay/streakblink"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-chalk transition-colors hover:border-volt/60 hover:text-volt"
          >
            Source on GitHub
            <Icon name="arrowUpRight" size={15} />
          </a>
        </div>
      </section>
    </main>
  );
}

function FactCard({
  icon,
  t,
  d,
}: {
  icon: IconName;
  t: string;
  d: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-raise p-5">
      <span className="grid h-9 w-9 place-items-center rounded-lg border border-volt/30 bg-volt/10 text-volt">
        <Icon name={icon} size={17} />
      </span>
      <div className="mt-4 font-mono text-lg font-bold tabular-nums text-chalk">
        {t}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-mute">{d}</p>
    </div>
  );
}

function TimelineItem({
  icon,
  label,
  title,
  body,
  sig,
  cluster,
}: {
  icon: IconName;
  label: string;
  title: string;
  body: React.ReactNode;
  sig?: string;
  cluster?: "devnet" | "mainnet";
}) {
  const explorerHref = sig
    ? cluster === "mainnet"
      ? `https://explorer.solana.com/tx/${sig}`
      : `https://explorer.solana.com/tx/${sig}?cluster=devnet`
    : undefined;

  return (
    <li className="rounded-2xl border border-white/10 bg-raise p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-volt/30 bg-volt/10 text-volt">
          <Icon name={icon} size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
            {label}
          </span>
          <div className="mt-1 font-bold text-chalk">{title}</div>
          <p className="mt-2 text-sm leading-relaxed text-mute">{body}</p>
          {sig && explorerHref && (
            <a
              href={explorerHref}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center gap-2 break-all rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 font-mono text-xs text-sky transition-colors hover:border-volt/50 hover:text-volt"
            >
              <Icon name="arrowUpRight" size={13} className="shrink-0" />
              {sig}
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
