import { Broadcast, GlobeSimple, HardDrives, Lightning, Lock, Question, Vault } from '@phosphor-icons/react';

function renderBrandSvg(normalized, size) {
  switch (normalized) {
    case 'google':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
          />
          <path fill="#4285F4" d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.2 1.1-.8 2.1-1.7 2.8l2.7 2.1c1.6-1.5 2.7-3.7 2.7-7.2z" />
          <path fill="#FBBC05" d="M6.1 14.3a5.8 5.8 0 0 1 0-4.6L3.4 7.6a9.5 9.5 0 0 0 0 8.8l2.7-2.1z" />
          <path fill="#34A853" d="M12 21.5c2.6 0 4.8-.9 6.4-2.3l-2.7-2.1c-.9.6-2.1 1-3.7 1-3.2 0-5.5-2.1-5.9-5l-2.7 2.1C5 18.8 8.2 21.5 12 21.5z" />
        </svg>
      );

    case 'youtube':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0000" />
          <path d="M10 9l5.5 3L10 15V9z" fill="#FFFFFF" />
        </svg>
      );

    case 'facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#1877F2" />
          <path
            d="M13.5 12.5h2.2l.4-2.7h-2.6V8.2c0-.8.3-1.5 1.5-1.5h1.2V4.3c-.2 0-1-.1-1.9-.1-2.1 0-3.5 1.3-3.5 3.7v1.9H8.4v2.7h2.4v7.2c.5.1 1 .1 1.5.1s.8 0 1.2-.1v-7.2z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'instagram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id="pf-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F58529" />
              <stop offset="50%" stopColor="#DD2A7B" />
              <stop offset="100%" stopColor="#8134AF" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="url(#pf-ig-grad)" strokeWidth="2.3" />
          <circle cx="12" cy="12" r="4" fill="none" stroke="url(#pf-ig-grad)" strokeWidth="2.1" />
          <circle cx="17.2" cy="6.8" r="1.25" fill="#DD2A7B" />
        </svg>
      );

    case 'whatsapp':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#25D366" d="M12 2.5A9.3 9.3 0 0 0 4 16.6L2.8 21l4.6-1.2A9.3 9.3 0 1 0 12 2.5z" />
          <path
            fill="#FFFFFF"
            d="M9.1 7.9c-.2-.4-.4-.4-.7-.4H7.8c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.1 1.4 3.3c.2.2 2.3 3.6 5.6 4.9 2.8 1.1 3.3.9 3.9.8.6-.1 1.9-.8 2.1-1.5.3-.8.3-1.4.2-1.5-.1-.1-.3-.2-.7-.4s-1.9-.9-2.2-1c-.3-.1-.5-.2-.7.2s-.8 1-.9 1.2c-.2.2-.3.2-.7 0-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-2-1.8-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.5l-.8-1.9z"
            transform="scale(0.86) translate(2 2)"
          />
        </svg>
      );

    case 'twitter':
    case 'twitter/x':
    case 'x':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#101828"
            d="M17.5 3h3l-6.6 7.5L21.7 21h-6.1l-4.8-6.3L5.4 21H2.3l7-8L2 3h6.2l4.3 5.7L17.5 3zm-1.1 16.2h1.7L7.3 4.7H5.5l10.9 14.5z"
          />
        </svg>
      );

    case 'netflix':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#B20710" d="M6.5 3h3.6v18H6.5zM13.9 3h3.6v18h-3.6z" />
          <path fill="#E50914" d="M6.5 3h3.6l7.4 18h-3.6L6.5 3z" />
        </svg>
      );

    case 'amazon':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#101828"
            d="M13.4 9.5c-1.8.1-4 .3-4 2.1 0 1 .6 1.6 1.5 1.6.8 0 1.6-.4 2.2-1.1.3-.4.3-1 .3-2.6zm2.5 5.4c-.3.2-.7.2-.9 0-.5-.4-.7-.7-.9-1.1-1 .9-1.7 1.2-3 1.2-1.5 0-2.7-.9-2.7-2.8 0-1.4.8-2.4 1.9-2.9 1-.4 2.3-.5 3.3-.6v-.2c0-.5.1-1.1-.3-1.4-.3-.4-.8-.5-1.3-.5-.9 0-1.7.4-1.9 1.3-.1.2-.2.4-.5.4l-1.9-.2c-.2-.1-.4-.2-.3-.5C8 5.4 9.7 4.5 11.7 4.5c1 0 2.3.3 3.1 1 .9.9.9 2.1.9 3.4v3c0 .9.4 1.3.7 1.8.1.2.1.4 0 .5l-.5.7z"
          />
          <path fill="none" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" d="M4 17.6c3.8 2.6 9.8 3.2 14.8.4" />
          <path fill="#FF9900" d="M18.2 16.4l2.4.7-1.1 2.3-.4-1.7-.9-1.3z" />
        </svg>
      );

    case 'microsoft':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="8.3" height="8.3" fill="#F25022" />
          <rect x="12.7" y="3" width="8.3" height="8.3" fill="#7FBA00" />
          <rect x="3" y="12.7" width="8.3" height="8.3" fill="#00A4EF" />
          <rect x="12.7" y="12.7" width="8.3" height="8.3" fill="#FFB900" />
        </svg>
      );

    case 'apple':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#1D1D1F"
            d="M16.5 12.6c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-.9 1.6-1.4 4.5.3 7.1.7 1.1 1.6 2.3 2.7 2.2 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1.1 2.6-2.2.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.3-.9-2.3-1.9zM14.3 6.3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z"
          />
        </svg>
      );

    case 'telegram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#26A5E4" />
          <path
            fill="#FFFFFF"
            d="M16.9 7.6l-1.9 9.1c-.1.6-.5.8-1 .5l-2.8-2.1-1.3 1.3c-.2.2-.3.3-.6.3l.2-2.8 5.2-4.7c.2-.2 0-.3-.3-.1l-6.4 4-2.8-.9c-.6-.2-.6-.6.1-.9l10.8-4.2c.5-.2.9.1.8.8z"
          />
        </svg>
      );

    case 'tiktok':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#25F4EE"
            d="M14.4 3h-2.5v11.6a2.3 2.3 0 1 1-1.6-2.2V9.8a4.9 4.9 0 1 0 4.2 4.8V8.8a6.2 6.2 0 0 0 3.7 1.2V7.5a3.7 3.7 0 0 1-3.8-3.6V3z"
            transform="translate(-0.7 -0.4)"
          />
          <path
            fill="#FE2C55"
            d="M14.4 3h-2.5v11.6a2.3 2.3 0 1 1-1.6-2.2V9.8a4.9 4.9 0 1 0 4.2 4.8V8.8a6.2 6.2 0 0 0 3.7 1.2V7.5a3.7 3.7 0 0 1-3.8-3.6V3z"
            transform="translate(0.7 0.4)"
          />
          <path
            fill="#101828"
            d="M14.4 3h-2.5v11.6a2.3 2.3 0 1 1-1.6-2.2V9.8a4.9 4.9 0 1 0 4.2 4.8V8.8a6.2 6.2 0 0 0 3.7 1.2V7.5a3.7 3.7 0 0 1-3.8-3.6V3z"
          />
        </svg>
      );

    case 'spotify':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#1DB954" />
          <path fill="none" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" d="M7.2 9.4c3.4-1 7-.7 9.8.8" />
          <path fill="none" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" d="M8.1 12.6c2.7-.7 5.7-.5 8 .8" />
          <path fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" d="M9 15.6c2-.5 4.2-.3 6 .6" />
        </svg>
      );

    case 'zoom':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="4.5" fill="#2D8CFF" />
          <rect x="5.2" y="8.6" width="9" height="6.8" rx="1.6" fill="#FFFFFF" />
          <path d="M15 10.6l3.8-2.2v7.2L15 13.4v-2.8z" fill="#FFFFFF" />
        </svg>
      );

    case 'discord':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#5865F2"
            d="M19.3 6.2A14.5 14.5 0 0 0 15.6 5l-.2.4a10.7 10.7 0 0 1 2.9 1.3 11.4 11.4 0 0 0-12.6 0A10.7 10.7 0 0 1 8.6 5.4L8.4 5a14.5 14.5 0 0 0-3.7 1.2C2.3 9.7 1.7 13.1 2 16.5a14.5 14.5 0 0 0 4.5 2.3l1-1.3a9.2 9.2 0 0 1-1.5-.7l.4-.3a10.4 10.4 0 0 0 11.2 0l.4.3c-.5.3-1 .5-1.5.7l1 1.3a14.5 14.5 0 0 0 4.5-2.3c.4-3.9-.6-7.3-2.7-10.3zM9.2 14.4c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8zm5.6 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8z"
          />
        </svg>
      );

    case 'github':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#181717"
            d="M12 2.2a9.8 9.8 0 0 0-3.1 19.1c.5.1.7-.2.7-.5v-1.8c-2.7.6-3.3-1.2-3.3-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.4-1.1.6-1.3-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.5 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A9.8 9.8 0 0 0 12 2.2z"
          />
        </svg>
      );

    case 'cloudflare':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#F38020"
            d="M16.5 16.5H6.2a3.2 3.2 0 0 1-.4-6.4 4.7 4.7 0 0 1 9.1-1.1 3.4 3.4 0 0 1 2.7 2.2 2.7 2.7 0 0 1-1.1 5.3z"
          />
          <path
            fill="#FAAD3F"
            d="M17.8 11.2a2.6 2.6 0 0 1 3.6 2.4 2.9 2.9 0 0 1-2.9 2.9h-1.8a3.2 3.2 0 0 0 1.1-5.3z"
          />
        </svg>
      );

    case 'https':
      return <Lock size={Math.max(12, size - 2)} className="text-[#027A48]" />;
    case 'tls':
      return <Vault size={Math.max(12, size - 2)} className="text-[#363F72]" />;
    case 'http':
      return <GlobeSimple size={Math.max(12, size - 2)} className="text-[#026AA2]" />;
    case 'dns':
      return <HardDrives size={Math.max(12, size - 2)} className="text-[#C11574]" />;
    case 'quic':
      return <Lightning size={Math.max(12, size - 2)} className="text-[#B93815]" />;
    case 'icmp':
      return <Broadcast size={Math.max(12, size - 2)} className="text-[#B54708]" />;
    default:
      return <Question size={Math.max(12, size - 2)} className="text-[#667085]" />;
  }
}

export function AppLogo({ name = 'Unknown', size = 20, showLabel = false, boxed = true, className = '' }) {
  const normalized = String(name || 'unknown').trim().toLowerCase();
  const icon = renderBrandSvg(normalized, size);

  if (!boxed) {
    return (
      <span className={`inline-flex items-center gap-2 ${className}`} title={name}>
        {icon}
        {showLabel && <span className="truncate font-medium text-[#101828]">{name}</span>}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`} title={name}>
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#E4E7EC] bg-white shadow-sm"
        style={{ width: size + 12, height: size + 12 }}
      >
        {icon}
      </span>
      {showLabel && <span className="truncate text-sm font-medium text-[#101828]">{name}</span>}
    </span>
  );
}
