import {
  ACTIONS_CORS_HEADERS,
  ActionGetResponse,
  ActionPostRequest,
  ActionPostResponse,
  MEMO_PROGRAM_ID,
  createPostResponse,
} from "@solana/actions";
import {
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { BOARD, FINAL_CLUSTER, MEMO_APP_TAG, getFinalConnection } from "@/lib/chain";
import {
  AWAY,
  HOME,
  fetchMatchState,
  liveQid,
} from "@/lib/livematch";
import { fetchLiveOdds } from "@/lib/txline";

// LIVE World Cup Final Blink: "Next goal — Spain or Argentina?" on the REAL
// match, resolved by the real TxLINE scores feed (~60s publication delay,
// stated honestly). Separate memo namespace (v2, m:"wcfinal") — the
// deterministic demo game is untouched.
export async function OPTIONS() {
  return new Response(null, { headers: ACTIONS_CORS_HEADERS });
}

const ORDINal = (n: number) =>
  n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`;

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;

  let state = null;
  let odds = null;
  try {
    [state, odds] = await Promise.all([
      fetchMatchState(),
      fetchLiveOdds().catch(() => null),
    ]);
  } catch {
    /* render the unavailable card below */
  }

  if (!state) {
    const payload: ActionGetResponse = {
      type: "action",
      icon: `${origin}/api/icon?mode=final`,
      title: "🏆 StreakBlink LIVE — World Cup Final",
      description:
        "Live TxLINE feed unavailable right now — refresh in a moment. (Free-tier feed, ~60s publication delay.)",
      label: "Feed unavailable",
      disabled: true,
    };
    return Response.json(payload, { headers: ACTIONS_CORS_HEADERS });
  }

  const n = state.nextGoalN;
  const finished = state.status === "finished";
  const oddsLine = odds
    ? ` Live 1X2: ${HOME.name} ${odds.prices.home.toFixed(2)} · draw ${odds.prices.draw.toFixed(2)} · ${AWAY.name} ${odds.prices.away.toFixed(2)}.`
    : "";

  const payload: ActionGetResponse = finished
    ? {
        type: "action",
        icon: `${origin}/api/icon?mode=final`,
        title: `🏆 StreakBlink LIVE — Final over: Spain ${state.score.esp}–${state.score.arg} Argentina`,
        description: `LIVE World Cup Final market closed. Real TxLINE data.${oddsLine}`,
        label: "Match finished",
        disabled: true,
      }
    : {
        type: "action",
        icon: `${origin}/api/icon?mode=final`,
        title: `🏆 StreakBlink LIVE — who scores the ${ORDINal(n)} goal of the Final?`,
        description:
          `REAL MATCH, REAL DATA: Spain vs Argentina, 2026 World Cup Final — ` +
          `score ${state.score.esp}–${state.score.arg} (${state.status === "pre" ? "kickoff 3:00 PM ET" : "in progress"}). ` +
          `Resolved by the live TxLINE scores feed (free tier, ~60s publication delay).${oddsLine} ` +
          `Your pick is a real Solana ${FINAL_CLUSTER} transaction; if the feed can't attribute the goal, the market voids — no fake wins.`,
        label: "Predict",
        links: {
          actions: [
            {
              type: "transaction" as const,
              label: `🇪🇸 ${HOME.name}`,
              href: `${origin}/api/actions/final?goal=${n}&choice=${HOME.code}`,
            },
            {
              type: "transaction" as const,
              label: `🇦🇷 ${AWAY.name}`,
              href: `${origin}/api/actions/final?goal=${n}&choice=${AWAY.code}`,
            },
          ],
        },
      };

  return Response.json(payload, { headers: ACTIONS_CORS_HEADERS });
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const choice = url.searchParams.get("choice") ?? "";
  const goalN = Number(url.searchParams.get("goal"));

  let account: PublicKey;
  try {
    const body: ActionPostRequest = await req.json();
    account = new PublicKey(body.account);
  } catch {
    return Response.json(
      { message: "Invalid request: missing account" },
      { status: 400, headers: ACTIONS_CORS_HEADERS }
    );
  }

  if (![HOME.code, AWAY.code].includes(choice) || !Number.isInteger(goalN) || goalN < 1) {
    return Response.json(
      { message: "Unknown market or choice." },
      { status: 400, headers: ACTIONS_CORS_HEADERS }
    );
  }

  let state;
  try {
    state = await fetchMatchState();
  } catch {
    return Response.json(
      { message: "Live feed unavailable — try again in a moment." },
      { status: 400, headers: ACTIONS_CORS_HEADERS }
    );
  }
  if (state.status === "finished") {
    return Response.json(
      { message: "The Final is over — market closed." },
      { status: 400, headers: ACTIONS_CORS_HEADERS }
    );
  }
  if (goalN !== state.nextGoalN) {
    return Response.json(
      {
        message: `Goal #${goalN} market is closed — the ${ORDINal(state.nextGoalN)} goal is now live. Refresh the Blink.`,
      },
      { status: 400, headers: ACTIONS_CORS_HEADERS }
    );
  }

  const conn = getFinalConnection();

  // Real user report (2026-07-19, live): "Signing failed" with no explanation
  // and no server-side RPC calls at all in this exact case -- the wallet's
  // own signAndSendTransaction never even reaches us. The most common real
  // cause is an empty wallet: the pick is 0-lamport, but the network fee
  // (~5000 lamports, single signature) still has to come from somewhere.
  // Catch that here with an honest, actionable message instead of letting
  // the wallet's own generic error stand in for it.
  const MIN_FEE_LAMPORTS = 5000;
  try {
    const balance = await conn.getBalance(account);
    if (balance < MIN_FEE_LAMPORTS) {
      return Response.json(
        {
          message: `Your wallet needs a small amount of ${FINAL_CLUSTER} SOL to cover the network fee (~0.000005 SOL) — the pick itself is free.`,
        },
        { status: 400, headers: ACTIONS_CORS_HEADERS }
      );
    }
  } catch {
    /* balance check is a courtesy, not a gate -- if the RPC call itself
       fails, fall through and let the normal tx-build/send path surface
       whatever the real error is */
  }

  const { blockhash } = await conn.getLatestBlockhash();
  const tx = new Transaction({ feePayer: account, recentBlockhash: blockhash }).add(
    SystemProgram.transfer({ fromPubkey: account, toPubkey: BOARD, lamports: 0 }),
    new TransactionInstruction({
      programId: new PublicKey(MEMO_PROGRAM_ID),
      keys: [],
      data: Buffer.from(
        JSON.stringify({
          v: 2,
          app: MEMO_APP_TAG,
          m: "wcfinal",
          qid: liveQid(goalN),
          pick: choice,
          w: account.toBase58(),
        }),
        "utf8"
      ),
    })
  );

  const teamName = choice === HOME.code ? HOME.name : AWAY.name;
  const payload: ActionPostResponse = await createPostResponse({
    fields: {
      type: "transaction",
      transaction: tx,
      message: `🔒 LIVE pick locked: ${teamName} to score goal #${goalN} of the Final`,
      links: {
        next: {
          type: "post",
          href: `${origin}/api/actions/final/next?goal=${goalN}&pick=${choice}`,
        },
      },
    },
  });

  return Response.json(payload, { headers: ACTIONS_CORS_HEADERS });
}
