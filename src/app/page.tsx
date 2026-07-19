import Link from "next/link";
import LiveQuestion from "./components/LiveQuestion";
import { FIXTURE } from "@/lib/fixture";
import { BOARD } from "@/lib/chain";

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-14 space-y-14">
      {/* Hero */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30 px-3 py-1">
            {FIXTURE.label}
          </span>
          <span className="rounded-full bg-purple-500/15 text-purple-300 border border-purple-400/30 px-3 py-1">
            Solana devnet
          </span>
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight text-white">
          🔥⚡ StreakBlink
        </h1>
        <p className="text-xl text-slate-300 leading-relaxed">
          Predict the next match event —{" "}
          <span className="text-white font-semibold">
            without leaving your social feed
          </span>
          . Tap a Blink, sign a devnet transaction, and your streak lives
          on-chain. No app. No install. The feed is the venue.
        </p>
        <p className="text-sm text-slate-400">
          {FIXTURE.title} · a new question every 90 seconds: next goal team,
          next card, over/under the next stat update.
        </p>
      </section>

      {/* Live round */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-white">Live right now</h2>
        <LiveQuestion />
      </section>

      {/* How it works */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-white">How it works</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {[
            {
              n: "1",
              t: "Tap in the feed",
              d: "The Blink unfurls wherever links unfurl. Pick France, Brazil, over or under — one tap.",
            },
            {
              n: "2",
              t: "Sign on devnet",
              d: "Your pick is a real Solana transaction: an SPL memo referencing the public board account. That IS the database.",
            },
            {
              n: "3",
              t: "Streak grows",
              d: "The fixture resolves the round. Call it right and 🔥 ticks up — share your streak card straight back into the feed.",
            },
          ].map((s) => (
            <li
              key={s.n}
              className="rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <div className="text-indigo-400 font-black text-2xl">{s.n}</div>
              <div className="text-white font-semibold mt-1">{s.t}</div>
              <p className="text-sm text-slate-400 mt-2">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Honesty / architecture */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
        <h2 className="text-xl font-bold text-white">
          What&apos;s real, what&apos;s replayed
        </h2>
        <ul className="text-sm text-slate-300 space-y-2 list-disc pl-5">
          <li>
            <span className="text-white font-medium">Real:</span> every
            prediction is a signed Solana devnet transaction; streaks and the
            leaderboard are reconstructed purely from chain history against
            board account{" "}
            <code className="text-indigo-300 break-all">{BOARD.toBase58()}</code>
            . There is no database.
          </li>
          <li>
            <span className="text-white font-medium">Replayed:</span> match
            events come from a recorded, TxLINE-shaped synthetic fixture on a
            compressed 90-second loop — no TxODDS credentials are used in this
            demo. A live TxLINE stream plugs in at one seam
            (<code className="text-indigo-300">src/lib/fixture.ts</code>) and
            nothing downstream changes.
          </li>
        </ul>
      </section>

      {/* Links */}
      <section className="flex flex-wrap gap-4">
        <Link
          href="/leaderboard"
          className="rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white px-6 py-3 font-semibold transition"
        >
          🏆 Streak leaderboard
        </Link>
        <Link
          href="/live"
          className="rounded-xl border border-emerald-400/40 hover:border-emerald-400/70 text-emerald-300 px-6 py-3 font-semibold transition"
        >
          📡 Live TxLINE feed
        </Link>
        <Link
          href="/final"
          className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 font-semibold transition"
        >
          🏆 THE FINAL — LIVE
        </Link>
        <a
          href="https://github.com/0xPulsePlay/streakblink"
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-white/20 hover:border-white/40 text-white px-6 py-3 font-semibold transition"
        >
          Source on GitHub
        </a>
      </section>
    </main>
  );
}
