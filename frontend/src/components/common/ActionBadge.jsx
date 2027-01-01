const ACTION_STYLES = {
  FORWARD: {
    text: '#067647',
    bg: '#ECFDF3',
    border: '#ABEFC6',
    dot: '#12B76A',
    pulse: false,
  },
  LOG_ONLY: {
    text: '#B54708',
    bg: '#FFFAEB',
    border: '#FEDF89',
    dot: '#F79009',
    pulse: false,
  },
  DROP: {
    text: '#D92D20',
    bg: '#FEF3F2',
    border: '#FECDCA',
    dot: '#F04438',
    pulse: true,
  },
};

export function ActionBadge({ action = 'FORWARD', className = '' }) {
  const key = String(action || 'FORWARD').toUpperCase();
  const cfg = ACTION_STYLES[key] || ACTION_STYLES.FORWARD;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium tracking-wide whitespace-nowrap ${className}`}
      style={{
        backgroundColor: cfg.bg,
        color: cfg.text,
        borderColor: cfg.border,
      }}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${cfg.pulse ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: cfg.dot }}
      />
      {key}
    </span>
  );
}
