import BlinkClient from "./BlinkClient";

export const metadata = {
  title: "StreakBlink — live Blink",
  description:
    "The StreakBlink action rendered by Dialect's official Blinks SDK — exactly what a feed unfurl shows.",
};

export default function BlinkPage() {
  return (
    <main className="rise mx-auto w-full max-w-xl space-y-6 px-5 pb-20 pt-10 sm:pt-14">
      <div className="space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-volt">
          The distribution mechanic
        </p>
        <h1 className="text-4xl font-black uppercase tracking-tight text-chalk sm:text-5xl">
          One tap,
          <br />
          in the feed
        </h1>
        <p className="text-sm leading-relaxed text-mute">
          This is Dialect&apos;s official Blinks renderer — the same component
          an X feed unfurl or wallet uses — pointed at our live devnet action
          endpoint. Connect any Solana wallet (devnet) and play for real.
        </p>
      </div>
      <BlinkClient />
      <p className="font-mono text-[11px] leading-relaxed text-faint">
        Endpoint: /api/actions/predict · Solana devnet · synthetic fixture,
        labeled honestly. New round every 90 seconds.
      </p>
    </main>
  );
}
