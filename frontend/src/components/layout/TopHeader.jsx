import { AlertTriangle, ChevronDown, Menu, Radar } from 'lucide-react';
import { NAV_ITEMS } from '../../data/apps.js';

export function TopHeader({
  activePage,
  mode,
  scans,
  activeScan,
  onSelectScan,
  onRunSample,
  onOpenSidebar,
  onNavigate,
  busy,
}) {
  const currentNav = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];
  const delta = activeScan?.comparison?.droppedDelta;

  return (
    <header
      data-testid="top-header"
      className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white/95 px-4 backdrop-blur-sm sm:px-6"
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          data-testid="mobile-menu-button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-[#E4E7EC] p-2 text-[#475467] hover:bg-[#F9FAFB] lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden font-medium text-[#667085] sm:inline">Deep Packet Inspection</span>
          <span className="hidden text-[#98A2B3] sm:inline">/</span>
          <span className="truncate font-semibold text-[#101828]">{currentNav.label}</span>
        </div>

        {scans.length > 0 && (
          <div className="relative hidden md:block">
            <select
              data-testid="active-scan-selector"
              value={activeScan?._id || ''}
              onChange={(e) => onSelectScan(e.target.value)}
              className="max-w-[230px] appearance-none truncate rounded-lg border border-[#D0D5DD] bg-[#F9FAFB] py-1.5 pl-3 pr-8 text-xs font-medium text-[#344054] transition-[border-color,background-color] duration-150 hover:border-[#98A2B3] focus:border-[#175CD3] focus:bg-white focus:outline-none"
            >
              {scans.map((scan) => (
                <option key={scan._id} value={scan._id}>
                  {scan.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085]"
            />
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {typeof delta === 'number' && delta !== 0 && (
          <button
            type="button"
            data-testid="header-delta-alert-button"
            onClick={() => onNavigate('overview')}
            className="hidden items-center gap-1.5 rounded-full border border-[#FECDCA] bg-[#FEF3F2] px-2.5 py-1 text-xs font-semibold text-[#D92D20] transition-[background-color] duration-150 hover:bg-[#FEE4E2] sm:inline-flex"
          >
            <AlertTriangle size={12} />
            {delta > 0 ? `+${delta} blocked` : `${delta} blocked`}
          </button>
        )}

        <span
          data-testid="connection-mode-pill"
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
            mode === 'live'
              ? 'border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]'
              : 'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]'
          }`}
          title={
            mode === 'live'
              ? 'Connected to Express + MongoDB backend API'
              : 'Backend offline — running rich interactive mock dataset'
          }
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              mode === 'live' ? 'bg-[#12B76A]' : 'bg-[#F79009]'
            }`}
          />
          {mode === 'live' ? 'Live API' : 'Demo Mode'}
        </span>

        <button
          type="button"
          data-testid="run-sample-scan-button"
          onClick={() => onRunSample('')}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-[#175CD3] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-[background-color,box-shadow] duration-150 hover:bg-[#154FC7] hover:shadow disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          <Radar size={15} className={busy ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">Run Sample Scan</span>
          <span className="sm:hidden">Sample</span>
        </button>
      </div>
    </header>
  );
}
