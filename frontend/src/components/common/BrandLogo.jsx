export function BrandLogo({ size = 38, className = '' }) {
  return (
    <img
      src="/logo.svg"
      width={size}
      height={size}
      alt="Deep Packet Inspection logo"
      className={`shrink-0 rounded-xl shadow-sm ${className}`}
    />
  );
}
