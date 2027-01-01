import {
  ArrowsClockwise,
  DownloadSimple,
  FileCode,
  GitFork,
  GlobeHemisphereWest,
  Lightning,
  Pulse,
  ShieldWarning,
} from '@phosphor-icons/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ActionBadge } from '../components/common/ActionBadge.jsx';
import { AppLogo } from '../components/common/AppLogo.jsx';
import { DeltaBanner } from '../components/common/DeltaBanner.jsx';
import { KpiCard } from '../components/common/KpiCard.jsx';
import { CHART_COLORS } from '../data/apps.js';
import { formatBytes, formatNumber } from '../services/api.js';

export function OverviewPage({
  scan,
  onRerun,
  onUndoScan,
  onExport,
  onDownloadPcap,
  onNavigate,
  onQuickBlockApp,
  busy,
}) {
  if (!scan) {
    return (
      <div className="card-surface p-12 text-center">
        <Pulse size={36} className="mx-auto mb-3 text-[#175CD3]" />
        <h2 className="text-lg font-bold text-[#101828]">No PCAP scan selected</h2>
        <p className="mt-1 text-sm text-[#475467]">
          Upload a capture file or run the sample enterprise PCAP to view traffic telemetry.
        </p>
        <button
          type="button"
          data-testid="overview-empty-upload-button"
          onClick={() => onNavigate('scans')}
          className="mt-5 rounded-lg bg-[#175CD3] px-4 py-2 text-sm font-semibold text-white transition-[background-color] duration-300 hover:bg-[#154FC7]"
        >
          Go to PCAP scans
        </button>
      </div>
    );
  }

  const stats = scan.stats || {};
  const dropRate = stats.totalPackets > 0 ? ((stats.droppedPackets / stats.totalPackets) * 100).toFixed(1) : '0.0';
  const maxAppCount = Math.max(1, ...(scan.appBreakdown || []).map((item) => item.count));

  return (
    <div className="space-y-6">
      {/* Page Header & Export Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">{scan.name}</h1>
          <p className="mt-1 text-xs text-[#475467] sm:text-sm">
            <span className="code-token mr-2">{scan.originalFilename}</span>
            {formatBytes(stats.totalBytes)} wire volume · {stats.tlsHandshakes || 0} TLS handshakes ·{' '}
            {stats.dnsQueries || 0} DNS queries · {stats.httpRequests || 0} HTTP requests
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="overview-rerun-button"
            onClick={() => onRerun(scan._id)}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-xs font-semibold text-[#344054] transition-[background-color] duration-300 hover:bg-[#F7F8FA] disabled:opacity-60"
          >
            <ArrowsClockwise size={14} />
            Re-run & compare
          </button>
          <button
            type="button"
            data-testid="export-json-button"
            onClick={() => onExport('json')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-xs font-semibold text-[#344054] transition-[background-color] duration-300 hover:bg-[#F7F8FA]"
          >
            <FileCode size={14} />
            Export JSON
          </button>
          <button
            type="button"
            data-testid="export-csv-button"
            onClick={() => onExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-xs font-semibold text-[#344054] transition-[background-color] duration-300 hover:bg-[#F7F8FA]"
          >
            <DownloadSimple size={14} />
            Export CSV
          </button>
          <button
            type="button"
            data-testid="download-pcap-button"
            onClick={onDownloadPcap}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#175CD3] px-3 py-2 text-xs font-semibold text-white transition-[background-color] duration-300 hover:bg-[#154FC7]"
          >
            <DownloadSimple size={14} />
            Download filtered PCAP
          </button>
        </div>
      </div>

      {/* Policy Re-run Comparison Banner */}
      <DeltaBanner
        comparison={scan.comparison}
        droppedPackets={stats.droppedPackets}
        onInspectFlows={() => onNavigate('flows', { action: 'DROP' })}
        onUndo={onUndoScan}
      />

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          testId="kpi-total-packets"
          label="Total packets analyzed"
          value={formatNumber(stats.totalPackets)}
          subtext={`${formatBytes(stats.totalBytes)} wire volume`}
          trend="+18.2% coverage"
          icon={Pulse}
        />
        <KpiCard
          testId="kpi-unique-flows"
          label="Unique 5-tuple flows"
          value={formatNumber(stats.uniqueFlows)}
          subtext={`${formatNumber(stats.tcpPackets)} TCP / ${formatNumber(stats.udpPackets)} UDP`}
          trend="98.4% stateful"
          icon={GitFork}
          iconClass="bg-[#F4F3FF] text-[#5925DC] border-[#D9D6FE]"
        />
        <KpiCard
          testId="kpi-dropped-packets"
          label="Enforcement drops"
          value={formatNumber(stats.droppedPackets)}
          subtext={`${dropRate}% drop ratio`}
          trend={`${stats.blockedFlows || 0} blocked flows`}
          icon={ShieldWarning}
          iconClass="bg-[#FEF3F2] text-[#D92D20] border-[#FECDCA]"
          valueClass="text-[#D92D20]"
        />
        <KpiCard
          testId="kpi-throughput"
          label="Engine throughput"
          value={formatNumber(stats.packetsPerSecond)}
          subtext={`packets / sec (${stats.processingTimeMs || 0} ms)`}
          trend="Sub-ms L7 DPI"
          icon={Lightning}
          iconClass="bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="card-surface p-5 pb-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#101828]">Traffic & drop timeline</h2>
              <p className="text-xs text-[#667085]">Forwarded vs dropped packets across capture time slices</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-[#475467]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#175CD3]" /> Forwarded
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D92D20]" /> Dropped
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer>
              <AreaChart data={scan.timeline || []} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="pfForwardGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#175CD3" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#175CD3" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="pfDropGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D92D20" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#D92D20" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
                <XAxis dataKey="label" stroke="#667085" fontSize={12} tickLine={false} />
                <YAxis stroke="#667085" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E4E7EC',
                    borderRadius: 12,
                    fontSize: 12,
                    boxShadow: '0 8px 24px -12px rgba(16,24,40,0.12)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="forwarded"
                  name="Forwarded"
                  stroke="#175CD3"
                  strokeWidth={2}
                  fill="url(#pfForwardGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="dropped"
                  name="Dropped"
                  stroke="#D92D20"
                  strokeWidth={2}
                  fill="url(#pfDropGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 pb-6 lg:col-span-4">
          <h2 className="text-base font-semibold text-[#101828]">L7 protocol distribution</h2>
          <p className="text-xs text-[#667085]">Classified by payload and port</p>

          <div className="relative mt-2 h-52 w-full">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={scan.protocolBreakdown || []}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                >
                  {(scan.protocolBreakdown || []).map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E4E7EC',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-lg font-bold text-[#101828]">
                {formatNumber(stats.totalPackets)}
              </span>
              <span className="text-xs text-[#667085]">total pkts</span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1.5">
            {(scan.protocolBreakdown || []).map((entry, idx) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 text-xs text-[#344054]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                />
                {entry.name}{' '}
                <span className="font-mono text-xs text-[#667085]">({formatNumber(entry.count)})</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Apps, Top SNI/Domains, Top Endpoints */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Top Detected Applications */}
        <div className="card-surface p-5 pb-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#101828] sm:text-base">Top detected apps</h2>
            <button
              type="button"
              onClick={() => onNavigate('rules')}
              className="text-xs font-semibold text-[#175CD3] transition-colors duration-300 hover:text-[#1138A6]"
            >
              Manage rules
            </button>
          </div>
          <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {(scan.appBreakdown || []).map((item) => {
              const pct = Math.max(5, Math.round((item.count / maxAppCount) * 100));
              const isBlocked = item.blocked > 0;
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <AppLogo name={item.name} size={16} showLabel />
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[#475467]">{formatNumber(item.count)}</span>
                      {onQuickBlockApp && !['HTTP', 'DNS', 'ICMP', 'Unknown'].includes(item.name) && (
                        <button
                          type="button"
                          data-testid={`overview-quick-toggle-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            onQuickBlockApp(item.name, {
                              x: rect.left + rect.width / 2,
                              y: rect.top + rect.height / 2,
                            });
                          }}
                          className={`rounded-md border px-2 py-0.5 text-xs font-semibold transition-[background-color,border-color,color] duration-300 ${
                            isBlocked
                              ? 'border-[#FECDCA] bg-[#FEF3F2] text-[#D92D20]'
                              : 'border-[#EAECF0] bg-[#F7F8FA] text-[#475467] hover:border-[#FECDCA] hover:text-[#D92D20]'
                          }`}
                        >
                          {isBlocked ? 'Blocked' : 'Block'}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                    <div
                      className="h-full rounded-full transition-[width] duration-500 ease-spring"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isBlocked ? '#D92D20' : '#175CD3',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top SNI & Domain Queries */}
        <div className="card-surface p-5 pb-6">
          <div className="mb-4 flex items-center gap-2">
            <GlobeHemisphereWest size={17} className="text-[#175CD3]" />
            <h2 className="text-sm font-semibold text-[#101828] sm:text-base">Top SNI & domains</h2>
          </div>
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {(scan.topDomains || []).slice(0, 12).map((item) => (
              <div
                key={item.domain}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <AppLogo name={item.app} size={15} boxed={false} />
                  <span className="truncate font-mono text-xs text-[#101828]">{item.domain}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="whitespace-nowrap font-mono text-xs text-[#667085]">{formatBytes(item.bytes)}</span>
                  <ActionBadge action={item.blocked > 0 ? 'DROP' : item.action || 'FORWARD'} className="px-1.5 py-0" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Source & Destination Endpoints */}
        <div className="card-surface p-5 pb-6">
          <h2 className="mb-4 text-sm font-semibold text-[#101828] sm:text-base">
            Top source & dest endpoints
          </h2>
          <div className="space-y-2">
            {(scan.topSrcIps || []).slice(0, 5).map((item) => {
              const flagged = item.ip === '192.168.1.50' || item.blocked > 0;
              return (
                <div
                  key={`src-${item.ip}`}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                    flagged ? 'border-[#FECDCA] bg-[#FEF3F2]' : 'border-[#EAECF0] bg-[#F7F8FA]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2 font-mono text-xs font-medium text-[#101828]">
                    <span className="shrink-0 rounded border border-[#B2DDFF] bg-white px-1.5 py-0.5 text-xs font-semibold text-[#175CD3]">
                      SRC
                    </span>
                    <span className="truncate">{item.ip}</span>
                    {flagged && (
                      <span className="shrink-0 rounded bg-[#D92D20] px-1.5 py-0.5 text-xs font-semibold text-white">
                        Alert
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-mono text-xs text-[#475467]">{formatNumber(item.count)} pkts</span>
                </div>
              );
            })}
            {(scan.topDstIps || []).slice(0, 4).map((item) => (
              <div
                key={`dst-${item.ip}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#EAECF0] bg-white px-3 py-2"
              >
                <span className="flex min-w-0 items-center gap-2 truncate font-mono text-xs text-[#344054]">
                  <span className="shrink-0 rounded border border-[#D0D5DD] bg-[#F2F4F7] px-1.5 py-0.5 text-xs font-semibold text-[#475467]">
                    DST
                  </span>
                  <span className="truncate">{item.ip}</span>
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-xs text-[#667085]">{formatBytes(item.bytes)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
