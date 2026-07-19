import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export async function GET() {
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
