// Broadcast ticker — a seamless two-copy marquee of mono uppercase facts.
// Honors prefers-reduced-motion (track freezes via globals.css).
export default function Ticker({ items }: { items: string[] }) {
  const Row = ({ hidden }: { hidden: boolean }) => (
    <div aria-hidden={hidden} className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="whitespace-nowrap px-5 font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
            {item}
          </span>
          <span className="inline-block h-1 w-1 rotate-45 bg-volt/70" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="overflow-hidden border-y border-white/10 py-2.5">
      <div className="ticker-track">
        <Row hidden={false} />
        <Row hidden={true} />
      </div>
    </div>
  );
}
