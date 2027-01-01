import { useState } from 'react';
import { Sidebar } from './Sidebar.jsx';
import { TopHeader } from './TopHeader.jsx';

export function AppLayout({
  activePage,
  onNavigate,
  mode,
  scans,
  activeScan,
  onSelectScan,
  onRunSample,
  ruleCount,
  droppedCount,
  busy,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="surface-grain flex min-h-[100dvh] bg-[#F7F8FA] text-[#101828]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-toast focus:rounded-lg focus:bg-[#175CD3] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        ruleCount={ruleCount}
        droppedCount={droppedCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          activePage={activePage}
          mode={mode}
          scans={scans}
          activeScan={activeScan}
          onSelectScan={onSelectScan}
          onRunSample={onRunSample}
          onOpenSidebar={() => setSidebarOpen(true)}
          onNavigate={onNavigate}
          busy={busy}
        />

        <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-5 pb-10 sm:p-8 sm:pb-12">
          {children}
        </main>
      </div>
    </div>
  );
}
