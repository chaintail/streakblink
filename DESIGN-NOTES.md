# DESIGN-NOTES — StreakBlink K3 blank-slate rebuild

**System: "broadcast desk at night."** The product is a live sports market that
lives inside a social feed, so the UI borrows TV broadcast grammar instead of
app grammar: a scorebug, a ticker, a results wire. Night-turf near-black
(`#060907`) with faint mow-stripe texture and a floodlight glow, chalk type,
one volt-lime accent (`#d7f75b`) reserved for live data / streaks / CTAs,
live-red for pulses and losses, gold for synthetic labels and rank 1. Geist for
display, Geist Mono (tabular) for every number, wallet, price and timestamp —
data always sets in mono. Zero emojis anywhere; one bespoke 24px stroke icon
family (17 glyphs, currentColor, round caps) replaces them.

**Novel components**
- `Scorebug` — the Final as a broadcast element: status strip, giant tabular
  score slabs, provenance footer ("TxLINE scores feed · ~60s publication delay").
- `RoundModule` — the demo market as a state machine: a Call-it → Locked →
  Result rail on top, a live countdown bar that drains the 60s pick window
  (timing parsed from the action payload itself — no invented data), option
  buttons wired to dial.to exactly as before.
- `StreakSegments` — the streak physically builds: one volt segment per win,
  each taller than the last so runs read as compounding; staggered pop-in.
- `Ticker` — seamless two-copy marquee carrying the honesty facts.
- `SiteHeader/SiteFooter` — sticky desk chrome with mono nav + DEVNET chip;
  footer carries the no-stakes / 0-lamport / no-database microcopy and board key.

**Motion** — CSS transforms/opacity only: spring-eased rises on page load
(staggered), pulsing live dots, segment pop-ins, linear countdown drain.
Everything is disabled under `prefers-reduced-motion`. Mobile-first; designed
and checked at 390px.

**Constraints kept** — `src/app/api/**` and `src/lib/**` byte-identical;
emoji-bearing action metadata untouched (stripped only at our display layer);
feed-delay, DEVNET, no-stakes, void-on-unattributable and SYNTHETIC labels all
preserved verbatim in meaning; all data wiring unchanged.
