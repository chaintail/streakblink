// The streak, physical: one volt segment per consecutive win, each taller
// than the last so a run reads as compounding. Segments pop in bottom-
// anchored with a stagger (disabled under prefers-reduced-motion).
export default function StreakSegments({
  current,
  max = 10,
  showCount = true,
}: {
  current: number;
  max?: number;
  showCount?: boolean;
}) {
  if (current <= 0) {
    return <span className="font-mono text-xs text-faint">—</span>;
  }
  const shown = Math.min(current, max);
  return (
    <span className="flex items-end gap-2">
      <span className="flex h-7 items-end gap-[3px]">
        {Array.from({ length: shown }, (_, i) => (
          <span
            key={i}
            className="seg-in w-[5px] rounded-[2px] bg-volt"
            style={{
              height: `${Math.min(9 + i * 2.2, 26)}px`,
              animationDelay: `${i * 45}ms`,
              boxShadow: "0 0 7px rgba(215, 247, 91, 0.35)",
            }}
          />
        ))}
      </span>
      {showCount && (
        <span className="font-mono text-sm font-bold tabular-nums text-volt">
          {current}
          {current > max ? "+" : ""}
        </span>
      )}
    </span>
  );
}
