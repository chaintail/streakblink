import { ImageResponse } from "next/og";
import { FINAL_CLUSTER } from "@/lib/chain";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const mode = new URL(req.url).searchParams.get("mode");
  if (mode === "final") return finalIcon();
  return demoIcon();
}

function finalIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #041712 0%, #0b2818 55%, #06251f 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 180, display: "flex" }}>🏆⚡</div>
        <div style={{ fontSize: 80, fontWeight: 800, display: "flex", letterSpacing: -2 }}>
          StreakBlink LIVE
        </div>
        <div style={{ fontSize: 34, color: "#6ee7b7", marginTop: 10, display: "flex" }}>
          the World Cup Final · next-goal market
        </div>
        <div
          style={{
            marginTop: 34,
            fontSize: 26,
            color: "#34d399",
            border: "2px solid #34d399",
            borderRadius: 12,
            padding: "8px 22px",
            display: "flex",
          }}
        >
          ESP vs ARG · LIVE TxLINE DATA · {FINAL_CLUSTER.toUpperCase()} PICKS
        </div>
      </div>
    ),
    { width: 800, height: 800 }
  );
}

function demoIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #0b0f1a 0%, #101b36 55%, #1a0f2e 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 200, display: "flex" }}>🔥⚡</div>
        <div style={{ fontSize: 84, fontWeight: 800, display: "flex", letterSpacing: -2 }}>
          StreakBlink
        </div>
        <div style={{ fontSize: 34, color: "#93c5fd", marginTop: 10, display: "flex" }}>
          predict the next event · right in the feed
        </div>
        <div
          style={{
            marginTop: 34,
            fontSize: 26,
            color: "#fbbf24",
            border: "2px solid #fbbf24",
            borderRadius: 12,
            padding: "8px 22px",
            display: "flex",
          }}
        >
          FRA vs BRA · SYNTHETIC FIXTURE · DEVNET
        </div>
      </div>
    ),
    { width: 800, height: 800 }
  );
}
