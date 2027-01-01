import { PROTOCOL_STYLES } from '../../data/apps.js';

export function ProtocolBadge({ protocol = 'Unknown', className = '' }) {
  const style = PROTOCOL_STYLES[protocol] || PROTOCOL_STYLES[String(protocol).toUpperCase()] || PROTOCOL_STYLES.Unknown;
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 font-mono text-xs font-medium tracking-wide ${className}`}
      style={{
        backgroundColor: style.bg,
        color: style.text,
        borderColor: style.border,
      }}
    >
      {protocol}
    </span>
  );
}
