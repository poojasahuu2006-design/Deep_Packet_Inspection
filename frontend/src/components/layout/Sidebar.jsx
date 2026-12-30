import {
  GitFork,
  Home,
  Layers,
  LayoutDashboard,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from '../../data/apps.js';

const ICONS = {
  Home,
  LayoutDashboard,
  GitFork,
  Layers,
  UploadCloud,
  ShieldAlert,
};

export function Sidebar({ activePage, onNavigate, open, onClose, ruleCount = 0, droppedCount = 0 }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-[#101828]/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        data-testid="app-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#E4E7EC] bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-[#EAECF0] px-5">
          <button
            type="button"
            data-testid="sidebar-brand-button"
            onClick={() => {
              onNavigate('home');
              onClose();
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#175CD3] text-white shadow-sm">
              <ShieldCheck size={19} />
            </span>
            <span>
              <span className="block text-[15px] font-bold leading-tight tracking-tight text-[#101828]">
                Packet Folio
              </span>
              <span className="block text-[11px] font-medium text-[#667085]">
                DPI & PCAP Analyzer
              </span>
            </span>
          </button>

          <button
            type="button"
            data-testid="sidebar-close-button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#667085] hover:bg-[#F2F4F7] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.icon] || Home;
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
                className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-[background-color,color] duration-150 ${
                  active
                    ? 'bg-[#EFF8FF] text-[#175CD3]'
                    : 'text-[#344054] hover:bg-[#F9FAFB] hover:text-[#101828]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    size={17}
                    className={active ? 'text-[#175CD3]' : 'text-[#667085] group-hover:text-[#344054]'}
                  />
                  {item.label}
                </span>
                {item.id === 'rules' && ruleCount > 0 && (
                  <span className="rounded-full border border-[#EAECF0] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#475467]">
                    {ruleCount}
                  </span>
                )}
                {item.id === 'flows' && droppedCount > 0 && (
                  <span className="rounded-full border border-[#FECDCA] bg-[#FEF3F2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#D92D20]">
                    {droppedCount > 999 ? `${(droppedCount / 1000).toFixed(1)}k` : droppedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer telemetry */}
        <div className="border-t border-[#EAECF0] p-4">
          <div className="rounded-xl border border-[#EAECF0] bg-[#F9FAFB] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#101828]">
              <span className="h-2 w-2 rounded-full bg-[#12B76A] animate-pulse" />
              DPI Engine Online
            </div>
            <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#475467]">
              Pure JS L7 Parser v1.0
              <br />
              17 app signatures loaded
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
