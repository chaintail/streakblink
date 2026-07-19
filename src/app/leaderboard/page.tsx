import Icon from "../components/Icon";
import StreakSegments from "../components/StreakSegments";
import { getLedger, shortWallet } from "@/lib/chain";
import { FIXTURE } from "@/lib/fixture";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const metadata = {
  title: "StreakBlink — leaderboard",
  description:
    "Every streak reconstructed live from Solana devnet prediction transactions.",
};

export default async function Leaderboard() {
  let entries: Awaited<ReturnType<typeof getLedger>>["entries"] = [];
  let error = false;
  try {
    entries = (await getLedger()).entries;
  } catch {
    error = true;
  }

  return (
    <main className="rise mx-auto w-full max-w-4xl space-y-8 px-5 pb-20 pt-10 sm:pt-14">
      <div className="space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-volt">
          Leaderboard
        </p>
        <h1 className="text-4xl font-black uppercase tracking-tight text-chalk sm:text-5xl">
          The streak board
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-mute">
          Reconstructed live from Solana devnet — every row is derived from
          signed prediction transactions, nothing else. {FIXTURE.label}.
        </p>
      </div>

      {error ? (
        <div className="flex items-center gap-3 rounded-2xl border border-gold/30 bg-gold/5 p-5 text-sm text-gold">
          <Icon name="radio" size={18} className="shrink-0" />
          Devnet RPC unavailable right now — refresh in a moment.
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-raise p-6 text-sm text-mute">
          No predictions on-chain yet. Be the first — tap the Blink on the home
          page.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-raise">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Wallet</th>
                <th className="px-4 py-3 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Icon name="bolt" size={12} className="text-volt" />
                    Streak
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">Best</th>
                <th className="px-4 py-3 font-medium">Record</th>
                <th className="px-4 py-3 font-medium">Card</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr
                  key={e.wallet}
                  className="border-b border-white/5 text-chalk last:border-0"
                >
                  <td
                    className={`px-4 py-3.5 font-mono text-xs tabular-nums ${
                      i === 0 ? "font-bold text-gold" : "text-faint"
                    }`}
                  >
                    {i + 1}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-mute">
                    {shortWallet(e.wallet)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StreakSegments current={e.current} />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-mute">
                    {e.best}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs tabular-nums">
                    {e.wins}-{e.losses}
                    {e.open > 0 && (
                      <span className="text-faint"> · {e.open} open</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <a
                      href={`/api/card/${e.wallet}`}
                      target="_blank"
                      aria-label={`Share card for ${shortWallet(e.wallet)}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-sky transition-colors hover:text-volt"
                    >
                      <Icon name="share" size={14} />
                      share
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs leading-relaxed text-faint">
        Each volt segment is one consecutive correct call — the streak builds
        left to right. A wrong call resets it to zero; best ever is kept
        alongside.
      </p>
    </main>
  );
}
