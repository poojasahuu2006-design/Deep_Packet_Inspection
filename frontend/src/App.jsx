import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { GlassShatter } from './components/effects/GlassShatter.jsx';
import { PondRipple } from './components/effects/PondRipple.jsx';
import { buildDemoDataset, INITIAL_DEMO_RULES } from './data/mockData.js';
import { FlowsPage } from './pages/FlowsPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { OverviewPage } from './pages/OverviewPage.jsx';
import { PacketsPage } from './pages/PacketsPage.jsx';
import { RulesPage } from './pages/RulesPage.jsx';
import { ScansPage } from './pages/ScansPage.jsx';
import { api, createScanSocket } from './services/api.js';

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function paginateDemo(items, filters, key) {
  const q = (filters.search || '').trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (filters.protocol && item.protocolName !== filters.protocol && item.l7Protocol !== filters.protocol) {
      return false;
    }
    if (filters.action && item.action !== filters.action) return false;
    if (filters.app && String(item.app).toLowerCase() !== String(filters.app).toLowerCase()) return false;
    if (key === 'packets' && filters.flowKey && item.flowKey !== filters.flowKey) return false;
    if (q) {
      const hay = [item.srcIp, item.dstIp, item.sni, item.httpHost, item.dnsQuery, item.domain, item.app]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (key === 'flows') {
    if (filters.sort === 'packets') filtered.sort((a, b) => b.totalPackets - a.totalPackets);
    else if (filters.sort === 'recent') filtered.sort((a, b) => b.lastSeenMs - a.lastSeenMs);
    else filtered.sort((a, b) => b.totalBytes - a.totalBytes);
  }

  const limit = Number(filters.limit) || 25;
  const page = Math.max(1, filters.page || 1);
  const start = (page - 1) * limit;
  return {
    page,
    limit,
    total: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    [key]: filtered.slice(start, start + limit),
  };
}

export default function App() {
  const [viewMode, setViewMode] = useState('landing'); // 'landing' (3D overview) | 'dashboard' (sidebar workspace)
  const [activePage, setActivePage] = useState('overview');
  const [mode, setMode] = useState('demo');
  const [busy, setBusy] = useState(false);
  const [progressState, setProgressState] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [shatterBurst, setShatterBurst] = useState(null);

  const [rules, setRules] = useState(INITIAL_DEMO_RULES);
  const [ruleHits, setRuleHits] = useState({});
  const [scans, setScans] = useState([]);
  const [activeScan, setActiveScan] = useState(null);
  const [previousScanId, setPreviousScanId] = useState(null);

  const demoStoreRef = useRef(new Map());
  const socketRef = useRef(null);

  const [flowFilters, setFlowFilters] = useState({ page: 1, limit: 25, protocol: '', action: '', app: '', search: '', sort: 'bytes' });
  const [flowsData, setFlowsData] = useState({ flows: [], page: 1, total: 0, totalPages: 1 });
  const [loadingFlows, setLoadingFlows] = useState(false);

  const [packetFilters, setPacketFilters] = useState({ page: 1, limit: 25, protocol: '', action: '', app: '', flowKey: '', search: '' });
  const [packetsData, setPacketsData] = useState({ packets: [], page: 1, total: 0, totalPages: 1 });
  const [loadingPackets, setLoadingPackets] = useState(false);
  const [selectedPacket, setSelectedPacket] = useState(null);

  const pushToast = useCallback((message, variant = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const triggerShatter = useCallback((point) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const x = point?.x ?? window.innerWidth / 2;
    const y = point?.y ?? window.innerHeight / 2;
    const id = `${Date.now()}-${Math.random()}`;
    setShatterBurst({ id, x, y });
    window.setTimeout(() => {
      setShatterBurst((curr) => (curr?.id === id ? null : curr));
    }, 850);
  }, []);

  const loadDemo = useCallback(() => {
    const dataset = buildDemoDataset(INITIAL_DEMO_RULES, null, 'Enterprise Multi-App Capture');
    demoStoreRef.current.clear();
    demoStoreRef.current.set(dataset.scan._id, dataset);
    setMode('demo');
    setRules(INITIAL_DEMO_RULES);
    setRuleHits(dataset.ruleHits || {});
    setScans([dataset.scan]);
    setActiveScan(dataset.scan);
  }, []);

  const refreshLive = useCallback(async (preferredScanId = null) => {
    const [ruleRes, scanRes] = await Promise.all([api.listRules(), api.listScans({ limit: 50 })]);
    setRules(ruleRes.rules || []);
    const list = scanRes.scans || [];
    setScans(list);

    const targetId = preferredScanId || list[0]?._id;
    if (targetId) {
      const detail = await api.getScan(targetId);
      setActiveScan(detail.scan);
    } else {
      setActiveScan(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const health = await api.health();
        if (!active) return;
        if (health?.database === 'connected') {
          setMode('live');
          await refreshLive();
          return;
        }
      } catch {
        // Fallback seamlessly to Demo Mode when backend isn't running
      }
      if (active) loadDemo();
    })();
    return () => {
      active = false;
    };
  }, [loadDemo, refreshLive]);

  useEffect(() => {
    if (mode !== 'live') return undefined;
    const socket = createScanSocket();
    socketRef.current = socket;

    socket.on('scan:started', (evt) => {
      setProgressState({ scanId: evt.scanId, percent: evt.progress || 8, label: `Parsing Ethernet & IP headers (${evt.name})...` });
    });

    socket.on('scan:progress', (evt) => {
      setProgressState({
        scanId: evt.scanId,
        percent: evt.percent || 50,
        label: `L7 DPI Classification: ${evt.processed}/${evt.total} packets (${evt.droppedPackets} dropped)`,
      });
    });

    socket.on('scan:completed', async (evt) => {
      setProgressState(null);
      setBusy(false);
      pushToast('PCAP inspection complete.', 'success');
      await refreshLive(evt.scanId);
      setActivePage('overview');
    });

    socket.on('scan:failed', (evt) => {
      setProgressState(null);
      setBusy(false);
      pushToast(evt.error || 'Scan failed.', 'danger');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [mode, pushToast, refreshLive]);

  useEffect(() => {
    if (!activeScan) {
      setFlowsData({ flows: [], page: 1, total: 0, totalPages: 1 });
      return;
    }

    if (mode === 'demo') {
      const store = demoStoreRef.current.get(activeScan._id);
      setFlowsData(paginateDemo(store?.flows || [], flowFilters, 'flows'));
      return;
    }

    let cancelled = false;
    setLoadingFlows(true);
    api
      .getFlows(activeScan._id, flowFilters)
      .then((res) => !cancelled && setFlowsData(res))
      .catch((err) => pushToast(err.message, 'danger'))
      .finally(() => !cancelled && setLoadingFlows(false));
    return () => {
      cancelled = true;
    };
  }, [activeScan, flowFilters, mode, pushToast]);

  useEffect(() => {
    if (!activeScan) {
      setPacketsData({ packets: [], page: 1, total: 0, totalPages: 1 });
      return;
    }

    if (mode === 'demo') {
      const store = demoStoreRef.current.get(activeScan._id);
      setPacketsData(paginateDemo(store?.packets || [], packetFilters, 'packets'));
      return;
    }

    let cancelled = false;
    setLoadingPackets(true);
    api
      .getPackets(activeScan._id, packetFilters)
      .then((res) => !cancelled && setPacketsData(res))
      .catch((err) => pushToast(err.message, 'danger'))
      .finally(() => !cancelled && setLoadingPackets(false));
    return () => {
      cancelled = true;
    };
  }, [activeScan, mode, packetFilters, pushToast]);

  const navigate = useCallback((page, presetFilters = null) => {
    if (page === 'landing') {
      setViewMode('landing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setViewMode('dashboard');
    if (page === 'flows' && presetFilters) {
      setFlowFilters((prev) => ({ ...prev, protocol: '', action: '', app: '', search: '', ...presetFilters, page: 1 }));
    }
    if (page === 'packets' && presetFilters) {
      setPacketFilters((prev) => ({ ...prev, protocol: '', action: '', app: '', flowKey: '', search: '', ...presetFilters, page: 1 }));
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const runDemoProgress = useCallback(async (builderFn) => {
    setBusy(true);
    const steps = [
      { pct: 20, label: 'Parsing Ethernet II & IPv4/IPv6 headers...' },
      { pct: 55, label: 'L4 TCP stream reassembly & 5-tuple tracking...' },
      { pct: 85, label: 'L7 DPI classification & firewall rule evaluation...' },
    ];
    for (const s of steps) {
      setProgressState({ percent: s.pct, label: s.label });
      await new Promise((r) => window.setTimeout(r, 210));
    }
    const dataset = builderFn();
    demoStoreRef.current.set(dataset.scan._id, dataset);
    setScans((prev) => [dataset.scan, ...prev]);
    setActiveScan(dataset.scan);
    setRuleHits(dataset.ruleHits || {});
    setProgressState(null);
    setBusy(false);
    return dataset.scan;
  }, []);

  const handleRunSample = async (name = '') => {
    setViewMode('dashboard');
    if (mode === 'demo') {
      await runDemoProgress(() => buildDemoDataset(rules, null, name || 'Enterprise Multi-App Capture'));
      setActivePage('overview');
      pushToast('Sample multi-app PCAP analyzed in Demo Mode.', 'success');
      return;
    }

    try {
      setBusy(true);
      const res = await api.createSampleScan(name);
      await refreshLive(res.scan._id);
      setActivePage('overview');
      pushToast('Sample capture analyzed via live backend.', 'success');
    } catch (err) {
      pushToast(err.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadFile = async (file, name) => {
    if (mode === 'demo') {
      pushToast('Connect backend + MongoDB for custom PCAP uploads. Running sample demo capture.', 'info');
      await handleRunSample(name || file.name);
      return;
    }

    try {
      setBusy(true);
      setProgressState({ percent: 10, label: `Uploading ${file.name}...` });
      const res = await api.uploadScan(file, name);
      if (res.scan?._id && socketRef.current) {
        socketRef.current.emit('scan:subscribe', res.scan._id);
      }
      pushToast('Upload accepted — streaming scan progress.', 'info');
    } catch (err) {
      setProgressState(null);
      setBusy(false);
      pushToast(err.message, 'danger');
    }
  };

  const handleSelectScan = async (scanId) => {
    if (mode === 'demo') {
      const store = demoStoreRef.current.get(scanId);
      if (store) {
        setActiveScan(store.scan);
        setRuleHits(store.ruleHits || {});
        setActivePage('overview');
      }
      return;
    }

    try {
      const res = await api.getScan(scanId);
      setActiveScan(res.scan);
      setActivePage('overview');
    } catch (err) {
      pushToast(err.message, 'danger');
    }
  };

  const handleRerunScan = async (scanId) => {
    const targetId = typeof scanId === 'string' ? scanId : activeScan?._id;
    if (!targetId) return;
    setPreviousScanId(targetId);

    if (mode === 'demo') {
      const prev = demoStoreRef.current.get(targetId)?.scan || activeScan;
      await runDemoProgress(() =>
        buildDemoDataset(rules, prev, `${prev.name.replace(/ \(Re-run\)$/g, '')} (Re-run)`)
      );
      setActivePage('overview');
      pushToast('Policy re-run complete — check the comparison delta banner.', 'success');
      return;
    }

    try {
      setBusy(true);
      const res = await api.rerunScan(targetId);
      await refreshLive(res.scan._id);
      setActivePage('overview');
      pushToast('Re-run complete against active firewall rules.', 'success');
    } catch (err) {
      pushToast(err.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteScan = async (scanId) => {
    if (mode === 'demo') {
      demoStoreRef.current.delete(scanId);
      const next = scans.filter((s) => s._id !== scanId);
      setScans(next);
      if (activeScan?._id === scanId) setActiveScan(next[0] || null);
      pushToast('Scan removed.', 'info');
      return;
    }

    try {
      await api.deleteScan(scanId);
      await refreshLive(activeScan?._id === scanId ? null : activeScan?._id);
      pushToast('Scan deleted.', 'info');
    } catch (err) {
      pushToast(err.message, 'danger');
    }
  };

  const handleOpenPacket = async (packetIndex) => {
    if (!activeScan) return;
    if (mode === 'demo') {
      const pkt = demoStoreRef.current.get(activeScan._id)?.packets?.find((p) => p.index === packetIndex);
      if (pkt) setSelectedPacket(pkt);
      return;
    }

    try {
      const res = await api.getPacketDetail(activeScan._id, packetIndex);
      setSelectedPacket(res.packet);
    } catch (err) {
      pushToast(err.message, 'danger');
    }
  };

  const handleCreateRule = async (payload, point) => {
    if (mode === 'demo') {
      const created = { _id: `rule-${Date.now()}`, ...payload, enabled: true };
      setRules((prev) => [created, ...prev]);
      if (payload.action === 'DROP') triggerShatter(point);
      pushToast(`Rule added: ${payload.type} ${payload.value} (${payload.action})`, 'success');
      return;
    }

    try {
      setBusy(true);
      const res = await api.createRule(payload);
      setRules((prev) => [res.rule, ...prev]);
      if (payload.action === 'DROP') triggerShatter(point);
      pushToast(`Rule created for ${res.rule.value}.`, 'success');
    } catch (err) {
      pushToast(err.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleRule = async (ruleId) => {
    if (mode === 'demo') {
      setRules((prev) => prev.map((r) => (r._id === ruleId ? { ...r, enabled: !r.enabled } : r)));
      return;
    }

    try {
      const res = await api.toggleRule(ruleId);
      setRules((prev) => prev.map((r) => (r._id === ruleId ? res.rule : r)));
    } catch (err) {
      pushToast(err.message, 'danger');
    }
  };

  const handleDeleteRule = async (ruleId) => {
    if (mode === 'demo') {
      setRules((prev) => prev.filter((r) => r._id !== ruleId));
      pushToast('Rule deleted.', 'info');
      return;
    }

    try {
      await api.deleteRule(ruleId);
      setRules((prev) => prev.filter((r) => r._id !== ruleId));
      pushToast('Rule deleted.', 'info');
    } catch (err) {
      pushToast(err.message, 'danger');
    }
  };

  const handleQuickToggleApp = async (appName, point) => {
    const existing = rules.find(
      (r) => r.type === 'APP' && String(r.value).toLowerCase() === appName.toLowerCase() && r.action === 'DROP'
    );
    if (existing) {
      await handleToggleRule(existing._id);
      if (!existing.enabled) triggerShatter(point);
      pushToast(`${appName} ${existing.enabled ? 'allowed' : 'blocked'}. Re-run scan to update metrics.`, 'info');
      return;
    }
    await handleCreateRule(
      {
        type: 'APP',
        value: appName,
        direction: 'ANY',
        action: 'DROP',
        description: `Quick-block ${appName} traffic`,
      },
      point
    );
  };

  const handleSeedRules = async () => {
    if (mode === 'demo') {
      setRules(INITIAL_DEMO_RULES);
      pushToast('Enterprise demo rules restored.', 'success');
      return;
    }

    try {
      const res = await api.seedRules();
      setRules(res.rules || []);
      pushToast(res.message || 'Demo rules seeded.', 'success');
    } catch (err) {
      pushToast(err.message, 'danger');
    }
  };

  const handleExport = (format) => {
    if (!activeScan) return;
    if (mode === 'live') {
      window.open(api.exportUrl(activeScan._id, format), '_blank', 'noopener,noreferrer');
      return;
    }

    const flows = demoStoreRef.current.get(activeScan._id)?.flows || [];
    if (format === 'json') {
      downloadBlob(JSON.stringify({ scan: activeScan, flows }, null, 2), 'dpi-report.json', 'application/json');
    } else {
      const header = 'flowKey,srcIp,dstIp,protocol,app,sni,action,totalPackets,totalBytes';
      const rows = flows.map((f) =>
        [f.flowKey, f.srcIp, f.dstIp, f.protocolName, f.app, f.sni || '', f.action, f.totalPackets, f.totalBytes].join(',')
      );
      downloadBlob([header, ...rows].join('\n'), 'dpi-flows.csv', 'text/csv');
    }
    pushToast(`Exported ${format.toUpperCase()} report.`, 'success');
  };

  const handleDownloadPcap = () => {
    if (!activeScan) return;
    if (mode === 'live') {
      window.open(api.pcapDownloadUrl(activeScan._id), '_blank', 'noopener,noreferrer');
      return;
    }
    pushToast('Binary filtered .pcap download requires the live backend.', 'info');
  };

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <OverviewPage
            scan={activeScan}
            onRerun={handleRerunScan}
            onUndoScan={previousScanId ? () => handleSelectScan(previousScanId) : null}
            onExport={handleExport}
            onDownloadPcap={handleDownloadPcap}
            onNavigate={navigate}
            onQuickBlockApp={handleQuickToggleApp}
            busy={busy}
          />
        );
      case 'flows':
        return (
          <FlowsPage
            flowsData={flowsData}
            filters={flowFilters}
            onChangeFilters={setFlowFilters}
            onInspectFlow={(flowKey) => navigate('packets', { flowKey })}
            loading={loadingFlows}
          />
        );
      case 'packets':
        return (
          <PacketsPage
            packetsData={packetsData}
            filters={packetFilters}
            onChangeFilters={setPacketFilters}
            onOpenPacket={handleOpenPacket}
            selectedPacket={selectedPacket}
            onClosePacket={() => setSelectedPacket(null)}
            loading={loadingPackets}
          />
        );
      case 'scans':
        return (
          <ScansPage
            mode={mode}
            scans={scans}
            activeScanId={activeScan?._id}
            progressState={progressState}
            onUploadFile={handleUploadFile}
            onRunSample={handleRunSample}
            onSelectScan={handleSelectScan}
            onRerunScan={handleRerunScan}
            onDeleteScan={handleDeleteScan}
            busy={busy}
          />
        );
      case 'rules':
        return (
          <RulesPage
            rules={rules}
            ruleHits={ruleHits}
            hasActiveScan={Boolean(activeScan)}
            onCreateRule={handleCreateRule}
            onToggleRule={handleToggleRule}
            onDeleteRule={handleDeleteRule}
            onSeedRules={handleSeedRules}
            onQuickToggleApp={handleQuickToggleApp}
            onRerunCompare={() => handleRerunScan(activeScan?._id)}
            busy={busy}
          />
        );
      case 'home':
      default:
        return (
          <HomePage
            activeScan={activeScan}
            onNavigate={navigate}
            onRunSample={handleRunSample}
            busy={busy}
          />
        );
    }
  };

  return (
    <>
      <PondRipple />
      <GlassShatter burst={shatterBurst} />
      {viewMode === 'landing' ? (
        <LandingPage
          mode={mode}
          activeScan={activeScan}
          onEnterDashboard={navigate}
          onRunSample={handleRunSample}
          busy={busy}
        />
      ) : (
        <AppLayout
          activePage={activePage}
          onNavigate={navigate}
          mode={mode}
          scans={scans}
          activeScan={activeScan}
          onSelectScan={handleSelectScan}
          onRunSample={handleRunSample}
          ruleCount={rules.filter((r) => r.enabled).length}
          droppedCount={activeScan?.stats?.droppedPackets || 0}
          busy={busy}
        >
          {renderPage()}
        </AppLayout>
      )}

      {/* Non-overlapping top-right-offset toast stack */}
      <div className="fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            data-testid="toast-notification"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg ${
              toast.variant === 'danger'
                ? 'border-[#FECDCA] bg-[#FEF3F2] text-[#912018]'
                : toast.variant === 'success'
                ? 'border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]'
                : 'border-[#E4E7EC] bg-white text-[#101828]'
            }`}
          >
            {toast.variant === 'danger' ? (
              <ShieldAlert size={15} className="shrink-0" />
            ) : toast.variant === 'success' ? (
              <CheckCircle2 size={15} className="shrink-0" />
            ) : (
              <Info size={15} className="shrink-0 text-[#175CD3]" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}
