import Link from "next/link";
import { getLedger, shortWallet } from "@/lib/chain";
import { FIXTURE } from "@/lib/fixture";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Leaderboard() {
  let entries: Awaited<ReturnType<typeof getLedger>>["entries"] = [];
  let error = false;
  try {
    entries = (await getLedger()).entries;
  } catch {
    error = true;
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-14 space-y-8">
      <div className="space-y-2">
        <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← StreakBlink
        </Link>
        <h1 className="text-4xl font-extrabold text-white">🏆 Streak leaderboard</h1>
        <p className="text-slate-400 text-sm">
          Reconstructed live from Solana devnet — every row is derived from
          signed prediction transactions, nothing else. {FIXTURE.label}.
        </p>
      </div>

      {error ? (
        <p className="text-amber-300">
          Devnet RPC unavailable right now — refresh in a moment.
        </p>
      ) : entries.length === 0 ? (
        <p className="text-slate-400">
          No predictions on-chain yet. Be the first — tap the Blink on the home
          page.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/5 text-slate-400 text-left">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Wallet</th>
                <th className="px-4 py-3 font-medium">🔥 Streak</th>
                <th className="px-4 py-3 font-medium">Best</th>
                <th className="px-4 py-3 font-medium">Record</th>
                <th className="px-4 py-3 font-medium">Card</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={e.wallet} className="border-t border-white/5 text-slate-200">
                  <td className="px-4 py-3">{i + 1}</td>
                  <td className="px-4 py-3 font-mono">{shortWallet(e.wallet)}</td>
                  <td className="px-4 py-3 text-amber-300 font-bold">
                    🔥 {e.current}
                  </td>
                  <td className="px-4 py-3">{e.best}</td>
                  <td className="px-4 py-3">
                    {e.wins}-{e.losses}
                    {e.open > 0 && (
                      <span className="text-slate-500"> · {e.open} open</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={`/api/card/${e.wallet}`}
                      target="_blank"
                      className="text-indigo-400 hover:text-indigo-300"
                    >
                      share ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
