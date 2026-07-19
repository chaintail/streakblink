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
import { FIXTURE } from "@/lib/fixture";
import {
  currentQid,
  fmtPrices,
  isOpen,
  nowSec,
  optionLabel,
  roundFor,
} from "@/lib/replay";
import { BOARD, MEMO_APP_TAG, getConnection } from "@/lib/chain";

export async function OPTIONS() {
  return new Response(null, { headers: ACTIONS_CORS_HEADERS });
}

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const now = nowSec();
  const qid = currentQid(now);
  const round = roundFor(qid);
  const open = isOpen(round, now);

  const header =
    `${FIXTURE.title} · ${FIXTURE.label}\n` +
    `Match clock ${round.clock} · prices: ${fmtPrices(round.prices)}\n`;

  const payload: ActionGetResponse = open
    ? {
        type: "action",
        icon: `${origin}/api/icon`,
        title: `🔥 StreakBlink — ${round.question}`,
        description:
          header +
          `Round #${qid} closes in ${round.locksAt - now}s. Tap to lock your pick as a devnet transaction — call it right and your on-chain streak grows.`,
        label: "Predict",
        links: {
          actions: round.options.map((o) => ({
            type: "transaction" as const,
            label: o.label,
            href: `${origin}/api/actions/predict?qid=${qid}&choice=${o.value}`,
          })),
        },
      }
    : {
        type: "action",
        icon: `${origin}/api/icon`,
        title: `🔥 StreakBlink — ${round.question}`,
        description:
          header +
          `Round #${qid} is locked — result: ${round.outcomeLabel}. Next question opens in ${round.endsAt - now}s. Refresh to play.`,
        label: `Locked — result: ${round.outcome}`,
        disabled: true,
      };

  return Response.json(payload, { headers: ACTIONS_CORS_HEADERS });
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const choice = url.searchParams.get("choice") ?? "";
  const qid = Number(url.searchParams.get("qid"));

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

  const now = nowSec();
  const liveQid = currentQid(now);
  const round = roundFor(liveQid);
  if (!Number.isFinite(qid) || qid !== liveQid || !isOpen(round, now)) {
    return Response.json(
      {
        message: `Round #${qid} already locked — a new question is live. Refresh the Blink and pick again.`,
      },
      { status: 400, headers: ACTIONS_CORS_HEADERS }
    );
  }
  if (!round.options.some((o) => o.value === choice)) {
    return Response.json(
      { message: `Unknown choice "${choice}" for round #${qid}.` },
      { status: 400, headers: ACTIONS_CORS_HEADERS }
    );
  }

  const conn = getConnection();
  const { blockhash } = await conn.getLatestBlockhash();

  const tx = new Transaction({
    feePayer: account,
    recentBlockhash: blockhash,
  }).add(
    // Reference the shared board account so the whole prediction history is
    // discoverable from chain with one signature lookup (no database).
    SystemProgram.transfer({
      fromPubkey: account,
      toPubkey: BOARD,
      lamports: 0,
    }),
    new TransactionInstruction({
      programId: new PublicKey(MEMO_PROGRAM_ID),
      keys: [],
      data: Buffer.from(
        JSON.stringify({
          v: 1,
          app: MEMO_APP_TAG,
          qid,
          pick: choice,
          w: account.toBase58(),
        }),
        "utf8"
      ),
    })
  );

  const payload: ActionPostResponse = await createPostResponse({
    fields: {
      type: "transaction",
      transaction: tx,
      message: `🔒 Locked: ${optionLabel(round, choice)} — round #${qid} resolves in ${Math.max(round.locksAt - now, 0)}s`,
      links: {
        next: {
          type: "post",
          href: `${origin}/api/actions/predict/next?qid=${qid}&pick=${choice}`,
        },
      },
    },
  });

  return Response.json(payload, { headers: ACTIONS_CORS_HEADERS });
}
