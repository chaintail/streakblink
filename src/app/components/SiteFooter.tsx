import Link from "next/link";
import { BOARD, FINAL_CLUSTER } from "@/lib/chain";
import Icon from "./Icon";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto w-full max-w-5xl space-y-4 px-5 py-8">
        <p className="max-w-2xl text-xs leading-relaxed text-mute">
          <span className="font-semibold text-chalk">
            Free predictions — no stakes, no payouts.
          </span>{" "}
          Every pick is a signed 0-lamport Solana transaction — devnet for
          the demo game, {FINAL_CLUSTER} for the live Final: an SPL memo
          referencing one public board account. The chain is the ledger;
          there is no database.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] text-faint">
          <span className="flex items-center gap-1.5">
            <Icon name="chain" size={13} />
            <span className="break-all">{BOARD.toBase58()}</span>
          </span>
          <a
            href="https://github.com/0xPulsePlay/streakblink"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-mute transition-colors hover:text-volt"
          >
            Source
            <Icon name="arrowUpRight" size={13} />
          </a>
          <Link
            href="/feedback"
            className="flex items-center gap-1.5 text-mute transition-colors hover:text-volt"
          >
            TxLINE feedback
          </Link>
        </div>
      </div>
    </footer>
  );
}
