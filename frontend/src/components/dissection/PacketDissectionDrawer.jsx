import { useState } from 'react';
import { ChevronDown, Layers, X } from 'lucide-react';
import { ActionBadge } from '../common/ActionBadge.jsx';
import { AppLogo } from '../common/AppLogo.jsx';
import { ProtocolBadge } from '../common/ProtocolBadge.jsx';
import { HexPayloadViewer } from './HexPayloadViewer.jsx';

function LayerAccordion({ title, data, testId }) {
  const [open, setOpen] = useState(true);
  if (!data) return null;

  const entries = Object.entries(data).filter(
    ([, val]) => val !== null && val !== undefined && val !== ''
  );
  if (entries.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-[#E4E7EC] bg-white">
      <button
        type="button"
        data-testid={testId}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between bg-[#F9FAFB] px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-[#344054] transition-[background-color] duration-150 hover:bg-[#F2F4F7]"
      >
        <span>{title}</span>
        <ChevronDown
          size={15}
          className={`text-[#667085] transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <dl className="divide-y divide-[#EAECF0] text-xs">
          {entries.map(([key, value]) => (
            <div key={key} className="grid grid-cols-[140px_1fr] gap-3 px-4 py-2">
              <dt className="font-medium text-[#667085]">{key}</dt>
              <dd className="break-all font-mono font-medium text-[#101828]">
                {Array.isArray(value) ? (value.length ? value.join(', ') : 'none') : String(value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function PacketDissectionDrawer({ packet, onClose }) {
  if (!packet) return null;

  const appLayer =
    packet.layers?.application ||
    packet.layers?.tls ||
    packet.layers?.http ||
    packet.layers?.dns ||
    null;

  return (
    <div
      data-testid="packet-dissection-backdrop"
      className="fixed inset-0 z-50 flex justify-end bg-[#101828]/35 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        data-testid="packet-dissection-drawer"
        className="flex h-full w-full max-w-[540px] flex-col border-l border-[#E4E7EC] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="Packet dissection drawer"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EAECF0] px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]">
              <Layers size={18} />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#101828]">
                Packet Frame <span className="font-mono">#{packet.index}</span>
              </h2>
              <p className="truncate font-mono text-xs text-[#667085]">
                {packet.flowKey || `${packet.srcIp} -> ${packet.dstIp}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="drawer-close-button"
            onClick={onClose}
            className="rounded-lg border border-[#E4E7EC] p-2 text-[#475467] transition-[background-color] duration-150 hover:bg-[#F2F4F7]"
            aria-label="Close dissection drawer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#EAECF0] bg-[#F9FAFB] px-6 py-3">
          <AppLogo name={packet.app} size={18} showLabel />
          <ProtocolBadge protocol={packet.l7Protocol || packet.protocolName} />
          <ActionBadge action={packet.action} />
          {packet.blockReason && (
            <span className="code-token text-[#D92D20] border-[#FECDCA] bg-[#FEF3F2]">
              {packet.blockReason}
            </span>
          )}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          <LayerAccordion
            testId="layer-ethernet-toggle"
            title="Section 1 — Frame & Ethernet II"
            data={packet.layers?.ethernet}
          />
          <LayerAccordion
            testId="layer-ip-toggle"
            title="Section 2 — Internet Protocol (IP)"
            data={packet.layers?.ip}
          />
          <LayerAccordion
            testId="layer-transport-toggle"
            title={`Section 3 — Transport (${packet.layers?.transport?.protocol || packet.layers?.transport?.type || packet.protocolName})`}
            data={packet.layers?.transport}
          />
          <LayerAccordion
            testId="layer-application-toggle"
            title="Section 4 — Application / DPI Insight"
            data={appLayer}
          />

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#475467]">
              Section 5 — Hex & ASCII Payload Inspector
            </h3>
            <HexPayloadViewer payloadPreview={packet.payloadPreview} />
          </div>
        </div>
      </aside>
    </div>
  );
}
