import { ArrowRight, RotateCcw, TrendingDown, TrendingUp } from 'lucide-react';

export function DeltaBanner({ comparison, droppedPackets, onInspectFlows, onUndo }) {
  if (!comparison || comparison.droppedDelta === null || comparison.droppedDelta === undefined) {
    return null;
  }

  const delta = comparison.droppedDelta;
  const base = comparison.previousDroppedPackets || 0;
  const pct = base > 0 ? Math.abs((delta / base) * 100).toFixed(1) : delta > 0 ? '100.0' : '0.0';
  const increased = delta >= 0;

  return (
    <div
      data-testid="policy-delta-banner"
      className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
        increased
          ? 'border-[#FECDCA] bg-[#FEF3F2] text-[#912018]'
          : 'border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-white ${
            increased ? 'border-[#FECDCA] text-[#D92D20]' : 'border-[#ABEFC6] text-[#067647]'
          }`}
        >
          {increased ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        </span>
        <div>
          <p className="text-sm font-semibold">
            Rules Updated: {delta >= 0 ? `+${delta.toLocaleString()}` : delta.toLocaleString()} packets dropped
            {base > 0 ? ` (${increased ? '+' : '-'}${pct}% change in enforcement coverage)` : ''}
          </p>
          <p className="mt-0.5 text-xs opacity-85">
            Previous dropped: <span className="font-mono font-semibold">{base.toLocaleString()}</span> → Current dropped:{' '}
            <span className="font-mono font-semibold">{(droppedPackets || 0).toLocaleString()}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onUndo && (
          <button
            type="button"
            data-testid="delta-banner-undo-button"
            onClick={onUndo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#344054] transition-[background-color,border-color] duration-150 hover:bg-[#F9FAFB]"
          >
            <RotateCcw size={13} />
            Previous Scan
          </button>
        )}
        {onInspectFlows && (
          <button
            type="button"
            data-testid="delta-banner-inspect-button"
            onClick={onInspectFlows}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#175CD3] px-3 py-1.5 text-xs font-medium text-white transition-[background-color] duration-150 hover:bg-[#154FC7]"
          >
            Inspect Dropped
            <ArrowRight size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
