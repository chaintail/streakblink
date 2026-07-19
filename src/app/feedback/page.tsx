import Link from "next/link";
import Icon, { IconName } from "../components/Icon";

export const metadata = {
  title: "StreakBlink — TxLINE/TxODDS feedback",
  description:
    "Concrete, from-the-field feedback on the TxLINE/TxODDS feed, gathered while building and running StreakBlink live against the 2026 World Cup Final.",
};

function Item({
  icon,
  title,
  body,
}: {
  icon: IconName;
  title: string;
  body: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-raise p-6">
      <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-volt">
        <Icon name={icon} size={14} />
        {title}
      </div>
      <div className="mt-3 space-y-2 text-sm leading-relaxed text-mute">
        {body}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  return (
    <main className="rise mx-auto w-full max-w-3xl space-y-10 px-5 pb-24 pt-10 sm:pt-14">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
          From the field · built &amp; run live on 2026-07-19
        </span>
        <h1 className="text-4xl font-black uppercase tracking-tight text-chalk sm:text-5xl">
          TxLINE / TxODDS feedback
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-mute">
          Not a wishlist — every item below is something we actually hit
          while running StreakBlink&apos;s live Final market against the real
          2026 World Cup Final, in production, in real time.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          What worked
        </h2>
        <Item
          icon="chain"
          title="The data was genuinely rich and real"
          body={
            <p>
              Full match feed — possession, cards, corners, shots, VAR
              review, player-level goal attribution in the final box score.
              Live 1X2 odds tracked match events tightly enough that we used
              odds movement as an independent cross-check against the scores
              feed more than once tonight.
            </p>
          }
        />
        <Item
          icon="bolt"
          title="Auth was simple and reliable"
          body={
            <p>
              Guest JWT + API token, straightforward to integrate, held up
              under load for hours of live polling without incident.
            </p>
          }
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          What cost us real hours
        </h2>
        <Item
          icon="radio"
          title="GameState never updates"
          body={
            <p>
              It stayed the literal string <code>&quot;scheduled&quot;</code>{" "}
              for the entire match, pre-kickoff through full-time. The real
              match-phase signal is <code>StatusId</code>, undocumented
              anywhere we found — we mapped it empirically: 1=pre, 2=1st
              half, 3=halftime, 4=2nd half, 6=waiting-extra-time, 7=ET1,
              9=ET2, 100=finalised.
            </p>
          }
        />
        <Item
          icon="cross"
          title="Goal overturns don't look like &quot;cancelled&quot;"
          body={
            <p>
              A VAR-overturned goal isn&apos;t flagged on the goal record
              itself. The feed emits a separate, later record —{" "}
              <code>Action:&quot;action_discarded&quot;</code> — whose{" "}
              <code>Id</code> matches the original event&apos;s{" "}
              <code>Id</code>. Scanning the goal event for cancel-shaped
              keywords (the obvious first approach) will never catch this;
              it requires whole-feed <code>Id</code>-correlation. This cost
              us a real public misreport before we found the mechanism.
            </p>
          }
        />
        <Item
          icon="clock"
          title="The free-tier snapshot endpoint is inconsistent per request"
          body={
            <p>
              Near-simultaneous requests to the same snapshot endpoint
              returned visibly different record sets — almost certainly
              different backend nodes at different lag. This caused a real
              user-facing bug (a public market flapping between states)
              until we started fetching multiple times per request and
              merging.
            </p>
          }
        />
        <Item
          icon="share"
          title="Three different shapes for &quot;which side&quot;"
          body={
            <p>
              A goal event&apos;s scorer field is a bare numeric{" "}
              <code>Participant</code> (1/2, home/away index) — distinct
              from the <code>ParticipantId</code>/<code>TeamId</code>{" "}
              numeric-ID convention used elsewhere in the same feed, and
              distinct again from the string <code>Team</code>/
              <code>Side</code> convention.
            </p>
          }
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-mute">
          Recommendations
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-mute">
          <li>Document the StatusId enum — it&apos;s the real source of truth for match phase.</li>
          <li>Document the discard/overturn mechanism explicitly — it&apos;s Id-correlated across records, not a same-record flag.</li>
          <li>Make the free-tier snapshot endpoint consistent across backend nodes, or document that it isn&apos;t and multi-fetch-merge is the expected pattern.</li>
          <li>A changelog or schema reference for the Action vocabulary would have saved real hours — we were reverse-engineering live, during the event we were building for.</li>
          <li>
            An official SDK — similar to{" "}
            <a
              href="https://github.com/0xPulsePlay/txline-kit"
              target="_blank"
              rel="noreferrer"
              className="text-volt hover:underline"
            >
              0xPulsePlay/txline-kit
            </a>{" "}
            (
            <a
              href="https://txline-kit.0xpulseplay.com"
              target="_blank"
              rel="noreferrer"
              className="text-volt hover:underline"
            >
              txline-kit.0xpulseplay.com
            </a>
            ) — that encoded these conventions would have saved most of
            tonight&apos;s debugging.
          </li>
        </ul>
      </section>

      <Link
        href="/story"
        className="inline-flex items-center gap-2 text-sm text-sky transition-colors hover:text-volt"
      >
        Back to the StreakBlink story
        <Icon name="arrowUpRight" size={14} />
      </Link>
    </main>
  );
}
