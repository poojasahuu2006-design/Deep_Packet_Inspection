import {
  CloudArrowUp,
  Fingerprint,
  GitFork,
  House,
  SquaresFour,
  Stack,
  X,
} from '@phosphor-icons/react';
import { NAV_ITEMS } from '../../data/apps.js';
import { BrandLogo } from '../common/BrandLogo.jsx';

const ICONS = {
  Home: House,
  LayoutDashboard: SquaresFour,
  GitFork,
  Layers: Stack,
  UploadCloud: CloudArrowUp,
  ShieldAlert: Fingerprint,
};

export function Sidebar({ activePage, onNavigate, open, onClose, ruleCount = 0, droppedCount = 0 }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-nav bg-[#101828]/30 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        data-testid="app-sidebar"
        className={`fixed inset-y-0 left-0 z-sidebar flex w-64 flex-col border-r border-[#E4E7EC] bg-white transition-transform duration-500 ease-spring lg:sticky lg:top-0 lg:h-[100dvh] lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-[#EAECF0] px-5">
          <button
            type="button"
            data-testid="sidebar-brand-button"
            onClick={() => {
              onNavigate('landing');
              onClose();
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <BrandLogo size={36} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold leading-tight tracking-tight text-[#101828]">
                Deep Packet Inspection
              </span>
              <span className="block text-xs font-medium text-[#667085]">
                PCAP & flow analyzer
              </span>
            </span>
          </button>

          <button
            type="button"
            data-testid="sidebar-close-button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#667085] transition-[background-color,color] duration-300 hover:bg-[#F2F4F7] hover:text-[#101828] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
          <p className="px-3 pb-1.5 text-xs font-medium tracking-wide text-[#667085]">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.icon] || House;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`nav-link-${item.id}`}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
                aria-current={active ? 'page' : undefined}
                className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-[background-color,color] duration-300 ${
                  active
                    ? 'bg-[#EFF8FF] text-[#175CD3]'
                    : 'text-[#344054] hover:bg-[#F7F8FA] hover:text-[#101828]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    size={17}
                    weight={active ? 'fill' : 'regular'}
                    className={active ? 'text-[#175CD3]' : 'text-[#667085] group-hover:text-[#344054]'}
                  />
                  {item.label}
                </span>
                {item.id === 'rules' && ruleCount > 0 && (
                  <span className="rounded-md border border-[#EAECF0] bg-white px-2 py-0.5 font-mono text-xs font-semibold text-[#475467]">
                    {ruleCount}
                  </span>
                )}
                {item.id === 'flows' && droppedCount > 0 && (
                  <span className="rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-2 py-0.5 font-mono text-xs font-semibold text-[#D92D20]">
                    {droppedCount > 999 ? `${(droppedCount / 1000).toFixed(1)}k` : droppedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer telemetry */}
        <div className="border-t border-[#EAECF0] p-4">
          <div className="rounded-xl border border-[#EAECF0] bg-[#F7F8FA] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#101828]">
              <span className="h-2 w-2 rounded-full bg-[#12B76A] animate-pulse" />
              DPI engine online
            </div>
            <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#475467]">
              Pure JS L7 parser v1.0
              <br />
              17 app signatures loaded
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
