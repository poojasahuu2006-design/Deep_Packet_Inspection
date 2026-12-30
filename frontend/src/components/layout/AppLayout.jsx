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
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#101828]">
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

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
