import { ImageResponse } from "next/og";
import { AWAY, HOME, MatchState, fetchMatchState } from "@/lib/livematch";

export const dynamic = "force-dynamic";

// NOTE: the task brief for this route assumed a `FINAL_CLUSTER` export on
// @/lib/chain (mirroring the "MAINNET PICKS"/"DEVNET PICKS" badge in
// src/app/api/icon/route.tsx). No such export exists in this codebase —
// icon/route.tsx's finalIcon() hardcodes the string "DEVNET PICKS" directly,
// and that matches actual behavior: the live Final market's on-chain
// transactions go through getConnection() in @/lib/chain, which resolves to
// devnet by default (see chain.ts). So this route reuses that same literal,
// matching the one real convention that exists rather than inventing a new
// abstraction. If/when the Final market moves to mainnet for real, this
// string (and icon/route.tsx's) needs updating together.
const CLUSTER_BADGE = "DEVNET PICKS";

const ORDINAL = (n: number) =>
  n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`;

const BG = "linear-gradient(160deg, #041712 0%, #0b2818 55%, #06251f 100%)";

export async function GET() {
  let state: MatchState | null = null;
  try {
    state = await fetchMatchState();
  } catch {
    /* render the unavailable card below */
  }

  if (!state) return unavailableCard();
  return matchCard(state);
}

function Chrome({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: BG,
        color: "white",
        fontFamily: "sans-serif",
        padding: 64,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 40, display: "flex" }}>🏆⚡</div>
        <div style={{ fontSize: 34, fontWeight: 800, display: "flex", letterSpacing: -1 }}>
          StreakBlink LIVE
        </div>
        <div style={{ flex: 1, display: "flex" }} />
        <div
          style={{
            fontSize: 20,
            color: "#34d399",
            border: "2px solid #34d399",
            borderRadius: 10,
            padding: "6px 16px",
            display: "flex",
          }}
        >
          {CLUSTER_BADGE}
        </div>
      </div>
      {children}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 22,
          color: "#6ee7b7",
          marginTop: "auto",
        }}
      >
        <div style={{ display: "flex" }}>predict live, on-chain</div>
        <div style={{ display: "flex" }}>
          Live TxLINE scores feed · free tier · ~60s publication delay
        </div>
      </div>
    </div>
  );
}

function matchCard(state: MatchState) {
  const finished = state.status === "finished";
  const marketLine = finished
    ? "Match finished — market closed"
    : `Who scores the ${ORDINAL(state.nextGoalN)} goal?`;
  const statusLine =
    state.status === "pre"
      ? "kickoff 3:00 PM ET"
      : finished
        ? "full time"
        : "in progress";

  return new ImageResponse(
    (
      <Chrome>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 28,
              fontSize: 96,
              fontWeight: 900,
            }}
          >
            <span style={{ display: "flex" }}>🇪🇸 {HOME.name}</span>
            <span style={{ display: "flex", color: "#34d399" }}>
              {state.score.esp} – {state.score.arg}
            </span>
            <span style={{ display: "flex" }}>{AWAY.name} 🇦🇷</span>
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#9ca3af",
              marginTop: 6,
              textTransform: "uppercase",
              letterSpacing: 2,
              display: "flex",
            }}
          >
            {statusLine}
          </div>
          <div
            style={{
              marginTop: 34,
              fontSize: 38,
              fontWeight: 700,
              color: "white",
              display: "flex",
            }}
          >
            {marketLine}
          </div>
          <div style={{ fontSize: 24, color: "#93c5fd", marginTop: 10, display: "flex" }}>
            2026 World Cup Final · Spain vs Argentina
          </div>
        </div>
      </Chrome>
    ),
    { width: 1200, height: 630 }
  );
}

function unavailableCard() {
  return new ImageResponse(
    (
      <Chrome>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ fontSize: 72, display: "flex" }}>📡</div>
          <div style={{ fontSize: 46, fontWeight: 800, marginTop: 16, display: "flex" }}>
            Live feed unavailable
          </div>
          <div style={{ fontSize: 26, color: "#9ca3af", marginTop: 12, display: "flex" }}>
            Refresh in a moment — Spain vs Argentina, the World Cup Final
          </div>
        </div>
      </Chrome>
    ),
    { width: 1200, height: 630 }
  );
}
