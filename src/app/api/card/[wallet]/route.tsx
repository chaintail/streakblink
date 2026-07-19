import { ImageResponse } from "next/og";
import { getLedger, shortWallet } from "@/lib/chain";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Shareable "🔥 N-streak" card, rendered live from on-chain state.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ wallet: string }> }
) {
  const { wallet } = await params;
  let current = 0;
  let best = 0;
  let record = "0-0";
  try {
    const ledger = await getLedger();
    const entry = ledger.entries.find((e) => e.wallet === wallet);
    if (entry) {
      current = entry.current;
      best = entry.best;
      record = `${entry.wins}-${entry.losses}`;
    }
  } catch {
    // render zeros if RPC is unavailable — never fake numbers
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 70,
          background: "linear-gradient(160deg, #0b0f1a 0%, #101b36 55%, #1a0f2e 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ fontSize: 44, fontWeight: 800, display: "flex" }}>🔥⚡ StreakBlink</div>
          <div style={{ fontSize: 24, color: "#93c5fd", display: "flex" }}>devnet · synthetic fixture</div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 30, marginTop: 40 }}>
          <div style={{ fontSize: 190, fontWeight: 900, display: "flex", color: "#fbbf24" }}>
            🔥 {current}
          </div>
          <div style={{ fontSize: 52, color: "#e5e7eb", display: "flex" }}>streak</div>
        </div>
        <div style={{ fontSize: 34, color: "#9ca3af", marginTop: 24, display: "flex", gap: 40 }}>
          <span>{shortWallet(wallet)}</span>
          <span>best {best}</span>
          <span>record {record}</span>
        </div>
        <div style={{ fontSize: 26, color: "#60a5fa", marginTop: 40, display: "flex" }}>
          Predict the next match event straight from your feed — streaks recorded on Solana.
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
