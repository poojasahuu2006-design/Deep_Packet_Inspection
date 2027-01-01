import { useState } from 'react';
import { ArrowRight, CaretLeft, CaretRight, MagnifyingGlass } from '@phosphor-icons/react';
import { ActionBadge } from '../components/common/ActionBadge.jsx';
import { AppLogo } from '../components/common/AppLogo.jsx';
import { ProtocolBadge } from '../components/common/ProtocolBadge.jsx';
import { SUPPORTED_APPS } from '../data/apps.js';
import { formatBytes, formatNumber } from '../services/api.js';

export function FlowsPage({ flowsData, filters, onChangeFilters, onInspectFlow, loading }) {
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const flows = flowsData?.flows || [];
  const page = flowsData?.page || 1;
  const totalPages = flowsData?.totalPages || 1;

  const submitSearch = (e) => {
    e.preventDefault();
    onChangeFilters({ ...filters, search: searchInput.trim(), page: 1 });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            5-tuple flows explorer
          </h1>
          <p className="mt-1 text-sm text-[#475467]">
            Stateful bidirectional flows. Select any row to inspect its frames in Packet Inspector.
          </p>
        </div>
        <span className="rounded-md border border-[#B2DDFF] bg-[#EFF8FF] px-3 py-1 font-mono text-xs font-semibold text-[#175CD3]">
          {formatNumber(flowsData?.total)} flows
        </span>
      </div>

      <section className="card-surface overflow-hidden">
        {/* Filter Controls */}
        <div className="space-y-3 border-b border-[#EAECF0] p-4">
          <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[230px] flex-1">
              <MagnifyingGlass size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" />
              <input
                type="text"
                data-testid="flows-search-input"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search IP, port, domain/SNI, or app..."
                className="w-full rounded-lg border border-[#D0D5DD] bg-white py-2 pl-9 pr-3 text-sm text-[#101828] placeholder:text-[#98A2B3] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
              />
            </div>

            <select
              data-testid="flows-app-filter"
              value={filters.app || ''}
              onChange={(e) => onChangeFilters({ ...filters, app: e.target.value, page: 1 })}
              className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#344054] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
            >
              <option value="">All apps (17)</option>
              {SUPPORTED_APPS.map((app) => (
                <option key={app.key} value={app.name}>{app.name}</option>
              ))}
            </select>

            <select
              data-testid="flows-sort-select"
              value={filters.sort || 'bytes'}
              onChange={(e) => onChangeFilters({ ...filters, sort: e.target.value, page: 1 })}
              className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#344054] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
            >
              <option value="bytes">Sort: byte volume</option>
              <option value="packets">Sort: packet count</option>
              <option value="recent">Sort: most recent</option>
            </select>

            <button
              type="submit"
              data-testid="flows-apply-search-button"
              className="rounded-lg bg-[#175CD3] px-3.5 py-2 text-sm font-semibold text-white transition-[background-color] duration-300 hover:bg-[#154FC7]"
            >
              Search
            </button>
          </form>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[#667085]">Protocol:</span>
              {['', 'TCP', 'UDP', 'ICMP'].map((proto) => (
                <button
                  key={proto || 'all'}
                  type="button"
                  data-testid={`flows-proto-pill-${(proto || 'all').toLowerCase()}`}
                  onClick={() => onChangeFilters({ ...filters, protocol: proto, page: 1 })}
                  className={`rounded-md border px-2.5 py-1 font-medium transition-[background-color,border-color,color] duration-300 ${
                    (filters.protocol || '') === proto
                      ? 'border-[#175CD3] bg-[#EFF8FF] text-[#175CD3]'
                      : 'border-[#E4E7EC] bg-white text-[#475467] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {proto || 'All'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[#667085]">Action:</span>
              {['', 'FORWARD', 'LOG_ONLY', 'DROP'].map((act) => (
                <button
                  key={act || 'all'}
                  type="button"
                  data-testid={`flows-action-pill-${(act || 'all').toLowerCase()}`}
                  onClick={() => onChangeFilters({ ...filters, action: act, page: 1 })}
                  className={`rounded-md border px-2.5 py-1 font-medium transition-[background-color,border-color,color] duration-300 ${
                    (filters.action || '') === act
                      ? 'border-[#175CD3] bg-[#EFF8FF] text-[#175CD3]'
                      : 'border-[#E4E7EC] bg-white text-[#475467] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {act || 'All'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E7EC] bg-[#F7F8FA] text-xs font-semibold text-[#475467]">
                <th className="whitespace-nowrap px-4 py-3">Application</th>
                <th className="whitespace-nowrap px-3 py-3">5-tuple endpoint</th>
                <th className="whitespace-nowrap px-3 py-3">Proto</th>
                <th className="whitespace-nowrap px-3 py-3">SNI / host / DNS</th>
                <th className="whitespace-nowrap px-3 py-3">In / out ratio</th>
                <th className="whitespace-nowrap px-3 py-3">State</th>
                <th className="whitespace-nowrap px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {loading ? (
                Array.from({ length: 6 }, (_, r) => (
                  <tr key={r} aria-label="Loading flows">
                    {Array.from({ length: 7 }, (_, c) => (
                      <td key={c} className="px-4 py-4">
                        <div className="skeleton h-3 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : flows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-[#667085]">
                    No flows match your active filters. Try clearing search or selecting All.
                  </td>
                </tr>
              ) : (
                flows.map((flow, idx) => {
                  const total = Math.max(1, (flow.packetsIn || 0) + (flow.packetsOut || 0));
                  const inPct = Math.round(((flow.packetsIn || 0) / total) * 100);
                  const host = flow.sni || flow.httpHost || flow.dnsQuery || '—';

                  return (
                    <tr
                      key={flow._id || flow.flowKey}
                      data-testid={`flow-row-${idx}`}
                      onClick={() => onInspectFlow(flow.flowKey)}
                      className={`cursor-pointer transition-[background-color] duration-300 ${
                        flow.action === 'DROP'
                          ? 'bg-[#FEF3F2]/45 hover:bg-[#FEF3F2]'
                          : 'hover:bg-[#F7F8FA]'
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <AppLogo name={flow.app} size={17} showLabel />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs text-[#101828]">
                        <div className="flex items-center gap-1.5">
                          <span>{flow.srcIp}:{flow.srcPort}</span>
                          <ArrowRight size={11} className="text-[#98A2B3]" />
                        </div>
                        <div className="text-[#667085]">{flow.dstIp}:{flow.dstPort}</div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <ProtocolBadge protocol={flow.l7Protocol || flow.protocolName} />
                      </td>
                      <td className="px-3 py-3.5 font-mono text-xs">
                        <div className="max-w-[180px] truncate text-[#101828]" title={host}>{host}</div>
                        {flow.tlsVersion && (
                          <span className="text-xs font-medium text-[#175CD3]">{flow.tlsVersion}</span>
                        )}
                      </td>
                      <td className="min-w-[164px] whitespace-nowrap px-3 py-3.5">
                        <div className="mb-1 flex items-center justify-between gap-2 font-mono text-xs text-[#475467]">
                          <span className="whitespace-nowrap">{formatNumber(flow.totalPackets)} pkts</span>
                          <span className="whitespace-nowrap">{formatBytes(flow.totalBytes)}</span>
                        </div>
                        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                          <div style={{ width: `${inPct}%`, backgroundColor: '#175CD3' }} />
                          <div style={{ width: `${100 - inPct}%`, backgroundColor: '#98A2B3' }} />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <span className="code-token">{flow.state}</span>
                      </td>
                      <td className="max-w-[170px] px-4 py-3.5">
                        <ActionBadge action={flow.action} />
                        {flow.blockReason && (
                          <p
                            title={flow.blockReason}
                            className="mt-1 max-w-[155px] truncate font-mono text-xs text-[#D92D20]"
                          >
                            {flow.blockReason}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECF0] bg-[#F7F8FA] px-5 py-3 text-xs text-[#475467]">
          <div className="flex items-center gap-3">
            <span>Page {page} of {totalPages}</span>
            <select
              data-testid="flows-limit-select"
              value={filters.limit || 25}
              onChange={(e) => onChangeFilters({ ...filters, limit: Number(e.target.value), page: 1 })}
              className="rounded-md border border-[#D0D5DD] bg-white px-2 py-1 text-xs"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="flows-prev-page"
              disabled={page <= 1}
              onClick={() => onChangeFilters({ ...filters, page: page - 1 })}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1 font-medium text-[#344054] transition-[background-color] duration-300 hover:bg-[#F2F4F7] disabled:opacity-45"
            >
              <CaretLeft size={14} /> Prev
            </button>
            <button
              type="button"
              data-testid="flows-next-page"
              disabled={page >= totalPages}
              onClick={() => onChangeFilters({ ...filters, page: page + 1 })}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1 font-medium text-[#344054] transition-[background-color] duration-300 hover:bg-[#F2F4F7] disabled:opacity-45"
            >
              Next <CaretRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
