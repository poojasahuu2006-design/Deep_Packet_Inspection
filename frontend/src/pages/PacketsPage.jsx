import { useState } from 'react';
import { CaretLeft, CaretRight, MagnifyingGlass, X } from '@phosphor-icons/react';
import { ActionBadge } from '../components/common/ActionBadge.jsx';
import { AppLogo } from '../components/common/AppLogo.jsx';
import { ProtocolBadge } from '../components/common/ProtocolBadge.jsx';
import { PacketDissectionDrawer } from '../components/dissection/PacketDissectionDrawer.jsx';
import { SUPPORTED_APPS } from '../data/apps.js';
import { formatNumber } from '../services/api.js';

export function PacketsPage({
  packetsData,
  filters,
  onChangeFilters,
  onOpenPacket,
  selectedPacket,
  onClosePacket,
  loading,
}) {
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const packets = packetsData?.packets || [];
  const page = packetsData?.page || 1;
  const totalPages = packetsData?.totalPages || 1;

  const submitSearch = (e) => {
    e.preventDefault();
    onChangeFilters({ ...filters, search: searchInput.trim(), page: 1 });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            Packet inspector
          </h1>
          <p className="mt-1 text-sm text-[#475467]">
            Select any captured frame to open the dissection drawer with hex and ASCII payload bytes.
          </p>
        </div>

        {filters.flowKey && (
          <button
            type="button"
            data-testid="clear-flow-filter-button"
            onClick={() => onChangeFilters({ ...filters, flowKey: '', page: 1 })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#B2DDFF] bg-[#EFF8FF] px-3 py-1.5 text-xs font-semibold text-[#175CD3] transition-[background-color] duration-300 hover:bg-[#D1E9FF]"
          >
            <X size={13} />
            Clear flow filter
          </button>
        )}
      </div>

      <section className="card-surface overflow-hidden">
        <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2.5 border-b border-[#EAECF0] p-4">
          <div className="relative min-w-[220px] flex-1">
            <MagnifyingGlass size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" />
            <input
              type="text"
              data-testid="packets-search-input"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search IP, SNI, HTTP host, DNS query..."
              className="w-full rounded-lg border border-[#D0D5DD] bg-white py-2 pl-9 pr-3 text-sm text-[#101828] placeholder:text-[#98A2B3] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
            />
          </div>

          <select
            data-testid="packets-protocol-filter"
            value={filters.protocol || ''}
            onChange={(e) => onChangeFilters({ ...filters, protocol: e.target.value, page: 1 })}
            className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#344054] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
          >
            <option value="">All protocols</option>
            <option value="TCP">TCP</option>
            <option value="UDP">UDP</option>
            <option value="ICMP">ICMP</option>
          </select>

          <select
            data-testid="packets-action-filter"
            value={filters.action || ''}
            onChange={(e) => onChangeFilters({ ...filters, action: e.target.value, page: 1 })}
            className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#344054] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
          >
            <option value="">All actions</option>
            <option value="FORWARD">FORWARD</option>
            <option value="LOG_ONLY">LOG_ONLY</option>
            <option value="DROP">DROP</option>
          </select>

          <select
            data-testid="packets-app-filter"
            value={filters.app || ''}
            onChange={(e) => onChangeFilters({ ...filters, app: e.target.value, page: 1 })}
            className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#344054] transition-[border-color] duration-300 focus:border-[#175CD3] focus:outline-none"
          >
            <option value="">All apps (17)</option>
            {SUPPORTED_APPS.map((app) => (
              <option key={app.key} value={app.name}>{app.name}</option>
            ))}
          </select>

          <button
            type="submit"
            data-testid="packets-apply-search-button"
            className="rounded-lg bg-[#175CD3] px-3.5 py-2 text-sm font-semibold text-white transition-[background-color] duration-300 hover:bg-[#154FC7]"
          >
            Apply
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E7EC] bg-[#F7F8FA] text-xs font-semibold text-[#475467]">
                <th className="whitespace-nowrap px-4 py-3">#</th>
                <th className="whitespace-nowrap px-4 py-3">Offset</th>
                <th className="whitespace-nowrap px-4 py-3">App</th>
                <th className="whitespace-nowrap px-4 py-3">Source → destination</th>
                <th className="whitespace-nowrap px-4 py-3">Protocol & flags</th>
                <th className="whitespace-nowrap px-4 py-3">DPI insight</th>
                <th className="whitespace-nowrap px-4 py-3">Length</th>
                <th className="whitespace-nowrap px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {loading ? (
                Array.from({ length: 6 }, (_, r) => (
                  <tr key={r} aria-label="Loading packets">
                    {Array.from({ length: 8 }, (_, c) => (
                      <td key={c} className="px-4 py-4">
                        <div className="skeleton h-3 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : packets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-[#667085]">
                    No packets match your active filters.
                  </td>
                </tr>
              ) : (
                packets.map((pkt, idx) => {
                  const insight = pkt.sni
                    ? `SNI: ${pkt.sni}`
                    : pkt.httpHost
                    ? `${pkt.httpMethod || 'GET'} ${pkt.httpHost}${pkt.httpPath || ''}`
                    : pkt.dnsQuery
                    ? `DNS ${pkt.dnsQtype || 'A'} ${pkt.dnsQuery}`
                    : pkt.domain || '—';

                  return (
                    <tr
                      key={pkt._id || pkt.index}
                      data-testid={`packet-row-${idx}`}
                      onClick={() => onOpenPacket(pkt.index)}
                      className={`cursor-pointer transition-[background-color] duration-300 ${
                        pkt.action === 'DROP'
                          ? 'bg-[#FEF3F2]/45 hover:bg-[#FEF3F2]'
                          : 'hover:bg-[#F7F8FA]'
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#667085]">{pkt.index}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#667085]">
                        +{pkt.offsetMs ?? 0}ms
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <AppLogo name={pkt.app} size={16} showLabel />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#101828]">
                        {pkt.srcIp}{pkt.srcPort ? `:${pkt.srcPort}` : ''} → {pkt.dstIp}{pkt.dstPort ? `:${pkt.dstPort}` : ''}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ProtocolBadge protocol={pkt.l7Protocol || pkt.protocolName} />
                          {pkt.tcpFlags?.length > 0 && (
                            <span className="font-mono text-xs text-[#667085]">
                              [{pkt.tcpFlags.join(',')}]
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="max-w-[210px] truncate px-4 py-3 font-mono text-xs text-[#344054]" title={insight}>
                        {insight}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#475467]">
                        {pkt.length} B
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <ActionBadge action={pkt.action} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECF0] bg-[#F7F8FA] px-5 py-3 text-xs text-[#475467]">
          <span>Page {page} of {totalPages} · {formatNumber(packetsData?.total)} frames</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="packets-prev-page"
              disabled={page <= 1}
              onClick={() => onChangeFilters({ ...filters, page: page - 1 })}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1 font-medium text-[#344054] transition-[background-color] duration-300 hover:bg-[#F2F4F7] disabled:opacity-45"
            >
              <CaretLeft size={14} /> Prev
            </button>
            <button
              type="button"
              data-testid="packets-next-page"
              disabled={page >= totalPages}
              onClick={() => onChangeFilters({ ...filters, page: page + 1 })}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1 font-medium text-[#344054] transition-[background-color] duration-300 hover:bg-[#F2F4F7] disabled:opacity-45"
            >
              Next <CaretRight size={14} />
            </button>
          </div>
        </div>
      </section>

      <PacketDissectionDrawer packet={selectedPacket} onClose={onClosePacket} />
    </div>
  );
}
