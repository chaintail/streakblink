# 🔥⚡ StreakBlink — next-event streaks via Solana Blinks

**Predict the next match event without leaving your social feed.** Tap a Blink,
sign a devnet transaction, and your streak lives on-chain. No app. No install.
The feed is the venue.

Built for the Superteam Earn × TxODDS World Cup hackathon —
**Consumer and Fan Experiences** track.

**Live demo:** https://streakblink.vercel.app
**The Blink, rendered live (Dialect SDK):** https://streakblink.vercel.app/blink
**Live TxLINE ingestion:** https://streakblink.vercel.app/live
**Blink (open in dial.to, devnet):** https://dial.to/?action=solana-action:https%3A%2F%2Fstreakblink.vercel.app%2Fapi%2Factions%2Fpredict&cluster=devnet

## The idea

Every prediction product makes fans come to it — an app, a site, a login. The
World Cup's actual attention surface is the social feed during the match.
StreakBlink inverts the funnel: the prediction market unfurls **inside the
feed** as a [Solana Action/Blink](https://solana.com/docs/advanced/actions).
A fan sees "Next goal — France or Brazil?", taps, signs with the wallet they
already have, and is back to scrolling in five seconds. The **Blink-native
distribution is the product** — the streak is the retention hook that brings
them back for the next event, and the shareable streak card is the loop that
recruits the next fan.

- **Micro-predictions, 90-second cadence:** next goal team, next card,
  over/under the next stat update. Binary taps — no odds math required.
- **Streaks, not payouts:** call it right and 🔥 grows; wrong resets to zero.
  Social bragging rights, zero regulatory surface for the MVP.
- **Every pick is a real transaction** on Solana devnet; the leaderboard is
  reconstructed from chain history alone.

## What's real vs. replayed (honest demo)

| Leg | Status |
|-----|--------|
| Prediction transactions | **Real** — signed SPL-memo transactions on Solana devnet |
| Streak ledger / leaderboard | **Real** — derived 100% from devnet chain history (no database) |
| Match events + prices (game loop) | **Replayed** — a recorded, TxLINE-shaped synthetic fixture on a compressed 90s loop, labeled as such in every UI surface |
| Live TxLINE ingestion | **Real** — [`/live`](https://streakblink.vercel.app/live) ingests the actual TxLINE free-tier feed (guest JWT + api-token auth, consensus demargined 1X2, ~60s publication delay) through the same normalization seam |
| Feed unfurl | Rendered by Dialect's official Blinks SDK at [`/blink`](https://streakblink.vercel.app/blink) — the same component an X/wallet unfurl uses |

Live TxLINE access is verified via the free tier (`src/lib/txline.ts`; token
lives in env, never in the repo). The prediction game intentionally runs on
the deterministic recorded fixture so rounds are reproducible for judging —
the live stream plugs in at exactly one seam (`src/lib/fixture.ts`,
`LIVE_FEED_SEAM`) where a thin adapter normalizes updates into
`FixtureEvent`s. Replay engine, Blink handlers, resolution, and streaks are
all downstream of that type and don't change.

## How it works

```
social feed / dial.to            Vercel (Next.js)                 Solana devnet
┌──────────────────┐   GET    ┌──────────────────────┐
│  Blink unfurls   │ ───────► │ /api/actions/predict │◄─ replay clock picks the
│ "Next goal: FRA  │          │  actions.json (CORS) │   live question from the
│  or BRA?"        │   POST   │                      │   TxLINE-shaped fixture
│  [🇫🇷] [🇧🇷]      │ ───────► │  builds unsigned tx: │
└──────────────────┘          │  memo{qid,pick} +    │
        │ sign                │  0-lamport ref to    │
        ▼                     │  BOARD account       │ ──► tx lands on devnet
┌──────────────────┐          ├──────────────────────┤
│ wallet signs —   │          │ /leaderboard         │◄── getSignaturesForAddress
│ fan keeps        │          │ /api/card/[wallet]   │    (BOARD) → rebuild every
│ scrolling        │          │  streaks, live       │    streak from chain alone
└──────────────────┘          └──────────────────────┘
```

The trick that removes the database: every prediction transaction includes a
0-lamport transfer referencing a public **board account**, so one
`getSignaturesForAddress` call discovers the entire prediction history. Rounds
are absolute 90-second windows from a fixed epoch (`qid = ⌊(t−EPOCH)/90⌋`), so
any observer can independently recompute every streak from chain + fixture —
the leaderboard is a pure function of public data.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3000

# simulate a full Blink tap from the CLI (devnet keypair with a little SOL):
node scripts/tap-blink.mjs http://localhost:3000 ~/my-devnet-keypair.json 0

# populate your own board with simulated fans (random picks, ~50% accuracy):
node scripts/simulate-fans.mjs http://localhost:3000 ~/funder-keypair.json 3 6
```

Optional env (see `.env.example`): `RPC_URL` to use a non-default devnet RPC.
To point at your own board account, change `BOARD` in `src/lib/chain.ts`.

## Repo map

- `src/lib/fixture.ts` — the TxLINE-shaped synthetic fixture + the live-feed seam
- `src/lib/replay.ts` — deterministic round clock, questions, resolution
- `src/lib/chain.ts` — devnet ledger reconstruction (board account scan → streaks)
- `src/app/api/actions/predict` — the Blink: GET metadata, POST unsigned tx, chained confirmation
- `src/app/actions.json` — Actions spec routing
- `src/app/leaderboard` — streak leaderboard, rendered from chain
- `src/app/api/card/[wallet]` — shareable 🔥 streak card (OG image)

## Production path

- Swap the fixture seam for the live TxLINE stream (one adapter).
- Real market resolution from the feed's authoritative event stream.
- Compress streak state into a small program account per wallet for
  mainnet-scale reads; the memo+board scheme is the devnet-honest MVP shape.
- Monetization: sponsored rounds ("next goal, presented by …"), premium streak
  cosmetics, and entry-fee streak pools once licensing allows.
