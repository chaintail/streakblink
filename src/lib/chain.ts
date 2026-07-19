import { Connection, PublicKey } from "@solana/web3.js";
import {
  BLOCKTIME_GRACE_SEC,
  currentQid,
  isResolved,
  nowSec,
  roundFor,
} from "./replay";

// The "board" — a devnet account every prediction transaction references
// (via a 0-lamport transfer). That single shared reference makes the entire
// prediction history discoverable with one getSignaturesForAddress call, so
// the streak ledger and leaderboard are reconstructed purely from devnet
// chain state. There is no database.
export const BOARD = new PublicKey(
  "8YzZqWg17wxHHHMsHA3zevqVdVbmYMGNEyoxuHHVJKeP"
);

export const MEMO_APP_TAG = "streakblink";

export function getConnection(): Connection {
  return new Connection(
    process.env.RPC_URL ?? "https://api.devnet.solana.com",
    "confirmed"
  );
}

// Which cluster the LIVE World Cup Final market (memo v2, m:"wcfinal") runs
// on. Everything else (the v1 demo game) always stays on devnet via
// getConnection() above. Defaults to devnet — set FINAL_CLUSTER=mainnet to
// move the Final market to Solana mainnet.
export const FINAL_CLUSTER =
  process.env.FINAL_CLUSTER === "mainnet" ? "mainnet" : "devnet";

export function getFinalConnection(): Connection {
  if (FINAL_CLUSTER === "mainnet") {
    return new Connection(
      process.env.MAINNET_RPC_URL ?? "https://api.mainnet-beta.solana.com",
      "confirmed"
    );
  }
  return getConnection();
}

export type Prediction = {
  wallet: string;
  qid: number;
  pick: string;
  signature: string;
  blockTime: number;
};

export type LedgerEntry = {
  wallet: string;
  current: number;
  best: number;
  wins: number;
  losses: number;
  open: number; // predictions not yet resolved
  lastPick?: { qid: number; pick: string; correct?: boolean };
};

export type LivePick = {
  wallet: string;
  goalN: number;
  pick: string; // "ESP" | "ARG"
  signature: string;
  blockTime: number;
};

export type Ledger = {
  fetchedAt: number;
  predictions: Prediction[];
  entries: LedgerEntry[];
  livePicks: LivePick[];
};

let cache: { at: number; data: Ledger } | null = null;
let inflight: Promise<Ledger> | null = null;
const TTL_MS = 30_000;

export async function getLedger(): Promise<Ledger> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;
  if (inflight) return inflight;
  inflight = buildLedger()
    .then((data) => {
      cache = { at: Date.now(), data };
      return data;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

// The entire ledger is reconstructed from ONE RPC call:
// getSignaturesForAddress returns, for every transaction touching the board,
// the signature, blockTime, error status AND the SPL-memo text. The memo
// carries {qid, pick, w(allet)}, so no per-transaction fetches are needed.
// The memo arrives as "[len] <text>" — strip the length prefix.
function parseMemo(memo: string | null): {
  qid: number;
  pick: string;
  w: string;
  m?: string;
} | null {
  if (!memo) return null;
  const text = memo.replace(/^\[\d+\]\s*/, "");
  try {
    const p = JSON.parse(text);
    if (
      p.app === MEMO_APP_TAG &&
      typeof p.qid === "number" &&
      typeof p.pick === "string" &&
      typeof p.w === "string"
    )
      return p;
  } catch {
    /* not ours */
  }
  return null;
}

// Live World Cup Final picks (memo v2, m:"wcfinal") live in a separate
// qid namespace: qid = LIVE_QID_BASE + goal ordinal.
const LIVE_QID_BASE = 2_000_000_000;

type BoardScan = { predictions: Prediction[]; livePicks: LivePick[] };

// Parses one getSignaturesForAddress(BOARD) result into v1 predictions and
// v2/wcfinal live picks. Shared by the devnet scan and (when FINAL_CLUSTER
// is mainnet) the extra mainnet scan below.
function scanBoard(
  sigs: Awaited<ReturnType<Connection["getSignaturesForAddress"]>>
): BoardScan {
  const predictions: Prediction[] = [];
  const livePicks: LivePick[] = [];
  for (const s of sigs) {
    if (s.err || s.blockTime == null) continue;
    const payload = parseMemo(s.memo);
    if (!payload) continue;
    if (payload.m === "wcfinal" && payload.qid > LIVE_QID_BASE) {
      // earliest pick per wallet+goal wins; validity vs. the real goal time
      // is decided at display time against the live scores feed
      livePicks.push({
        wallet: payload.w,
        goalN: payload.qid - LIVE_QID_BASE,
        pick: payload.pick,
        signature: s.signature,
        blockTime: s.blockTime,
      });
      continue;
    }
    // A prediction only counts if it landed inside its round's open window.
    const round = roundFor(payload.qid);
    if (
      s.blockTime < round.startsAt ||
      s.blockTime > round.locksAt + BLOCKTIME_GRACE_SEC
    )
      continue;
    predictions.push({
      wallet: payload.w,
      qid: payload.qid,
      pick: payload.pick,
      signature: s.signature,
      blockTime: s.blockTime,
    });
  }
  return { predictions, livePicks };
}

async function buildLedger(): Promise<Ledger> {
  const conn = getConnection();
  const isMainnetFinal = FINAL_CLUSTER === "mainnet";

  // v1 (demo game) always comes from the devnet scan. v2/wcfinal live picks
  // come from devnet unless the Final market has moved to mainnet, in which
  // case they come exclusively from the mainnet scan instead.
  const [devnetScan, mainnetScan] = await Promise.all([
    conn.getSignaturesForAddress(BOARD, { limit: 1000 }).then(scanBoard),
    isMainnetFinal
      ? getFinalConnection()
          .getSignaturesForAddress(BOARD, { limit: 1000 })
          .then(scanBoard)
      : Promise.resolve<BoardScan | null>(null),
  ]);

  const predictions = devnetScan.predictions;
  const livePicks = isMainnetFinal && mainnetScan
    ? mainnetScan.livePicks
    : devnetScan.livePicks;

  livePicks.sort((a, b) => a.blockTime - b.blockTime);
  const seenLive = new Set<string>();
  const dedupedLive = livePicks.filter((p) => {
    const k = `${p.wallet}:${p.goalN}`;
    if (seenLive.has(k)) return false;
    seenLive.add(k);
    return true;
  });

  // Earliest prediction per (wallet, qid) wins; later ones are ignored.
  const byWalletQid = new Map<string, Prediction>();
  predictions.sort((a, b) => a.blockTime - b.blockTime);
  for (const p of predictions) {
    const key = `${p.wallet}:${p.qid}`;
    if (!byWalletQid.has(key)) byWalletQid.set(key, p);
  }

  const byWallet = new Map<string, Prediction[]>();
  for (const p of byWalletQid.values()) {
    const list = byWallet.get(p.wallet) ?? [];
    list.push(p);
    byWallet.set(p.wallet, list);
  }

  const now = nowSec();
  const entries: LedgerEntry[] = [];
  for (const [wallet, list] of byWallet) {
    list.sort((a, b) => a.qid - b.qid);
    let current = 0;
    let best = 0;
    let wins = 0;
    let losses = 0;
    let open = 0;
    let lastPick: LedgerEntry["lastPick"];
    for (const p of list) {
      if (!isResolved(p.qid, now)) {
        open++;
        lastPick = { qid: p.qid, pick: p.pick };
        continue;
      }
      const correct = roundFor(p.qid).outcome === p.pick;
      if (correct) {
        wins++;
        current++;
        best = Math.max(best, current);
      } else {
        losses++;
        current = 0;
      }
      lastPick = { qid: p.qid, pick: p.pick, correct };
    }
    entries.push({ wallet, current, best, wins, losses, open, lastPick });
  }

  entries.sort(
    (a, b) => b.current - a.current || b.best - a.best || b.wins - a.wins
  );

  return {
    fetchedAt: now,
    predictions: [...byWalletQid.values()],
    entries,
    livePicks: dedupedLive,
  };
}

export function shortWallet(w: string): string {
  return `${w.slice(0, 4)}…${w.slice(-4)}`;
}

export { currentQid };
