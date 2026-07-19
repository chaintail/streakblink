import Link from "next/link";
import BlinkClient from "./BlinkClient";

export const metadata = {
  title: "StreakBlink — live Blink",
  description:
    "The StreakBlink action rendered by Dialect's official Blinks SDK — exactly what a feed unfurl shows.",
};

export default function BlinkPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-12 space-y-6">
      <div className="space-y-2">
        <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← StreakBlink
        </Link>
        <h1 className="text-3xl font-extrabold text-white">The Blink, live</h1>
        <p className="text-sm text-slate-400">
          This is Dialect&apos;s official Blinks renderer — the same component
          an X feed unfurl or wallet uses — pointed at our live devnet action
          endpoint. Connect any Solana wallet (devnet) and play for real.
        </p>
      </div>
      <BlinkClient />
      <p className="text-xs text-slate-500">
        Endpoint: <code>/api/actions/predict</code> · Solana devnet · synthetic
        fixture, labeled honestly. New round every 90 seconds.
      </p>
    </main>
  );
}
