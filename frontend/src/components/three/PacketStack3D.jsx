import { useState } from 'react';
import { Layers } from 'lucide-react';

const STACK_LAYERS = [
  {
    id: 'l7',
    badge: 'L7',
    title: 'TLS ClientHello / SNI',
    accent: '#067647',
    bg: '#ECFDF3',
    border: '#ABEFC6',
    fields: [
      ['SNI Hostname', 'www.youtube.com'],
      ['TLS Version', 'TLS 1.3 (0x0304)'],
      ['ALPN', 'h2, http/1.1'],
      ['Action', 'FORWARD / DROP'],
    ],
    summary: 'Deep payload inspection reads plaintext SNI, HTTP Host headers, and DNS queries before applying policy rules.',
  },
  {
    id: 'l4',
    badge: 'L4',
    title: 'TCP / UDP Transport',
    accent: '#5925DC',
    bg: '#F4F3FF',
    border: '#D9D6FE',
    fields: [
      ['Src / Dst Port', '49241 → 443'],
      ['Flags', 'SYN, ACK, PSH'],
      ['Window Size', '65,535 bytes'],
      ['Flow Tracking', 'Bidirectional 5-tuple'],
    ],
    summary: 'Tracks sequence numbers, TCP lifecycle state, and port pairs to group individual packets into conversations.',
  },
  {
    id: 'l3',
    badge: 'L3',
    title: 'IPv4 / IPv6 Routing',
    accent: '#175CD3',
    bg: '#EFF8FF',
    border: '#B2DDFF',
    fields: [
      ['Source IP', '192.168.1.22'],
      ['Destination IP', '142.250.185.110'],
      ['TTL / Hop Limit', '64'],
      ['Protocol', 'TCP (6) / UDP (17)'],
    ],
    summary: 'Dissects IPv4 options, IPv6 extension headers, and fragmentation offsets while flagging suspicious source hosts.',
  },
  {
    id: 'l2',
    badge: 'L2',
    title: 'Ethernet II & VLAN',
    accent: '#B54708',
    bg: '#FFFAEB',
    border: '#FEDF89',
    fields: [
      ['Src MAC', 'a4:c3:f0:11:22:02'],
      ['Dst MAC', '00:1c:73:aa:bb:cc'],
      ['EtherType', '0x0800 (IPv4)'],
      ['VLAN Tag', '802.1Q supported'],
    ],
    summary: 'Reads raw binary frames directly from LE/BE microsecond or nanosecond PCAP files with strict bounds validation.',
  },
];

export function PacketStack3D() {
  const [selectedId, setSelectedId] = useState('l7');
  const [expanded, setExpanded] = useState(true);
  const selected = STACK_LAYERS.find((layer) => layer.id === selectedId) || STACK_LAYERS[0];

  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
      {/* Left: Interactive 3D Isometric Stack */}
      <div
        className="lg:col-span-6 flex min-h-[340px] items-center justify-center"
        onMouseEnter={() => setExpanded(true)}
      >
        <div
          data-testid="packet-stack-3d"
          className="packet-stack-stage relative h-[280px] w-full max-w-[360px]"
        >
          {STACK_LAYERS.map((layer, index) => {
            const isSelected = layer.id === selectedId;
            const gap = expanded ? 56 : 26;
            const translateZ = (STACK_LAYERS.length - 1 - index) * gap;
            const lift = isSelected ? 16 : 0;

            return (
              <button
                key={layer.id}
                type="button"
                data-testid={`stack-layer-${layer.id}`}
                onClick={() => {
                  setSelectedId(layer.id);
                  setExpanded(true);
                }}
                style={{
                  transform: `translateZ(${translateZ + lift}px)`,
                  borderColor: isSelected ? layer.accent : layer.border,
                }}
                className={`packet-stack-plate absolute inset-x-0 top-12 flex h-36 w-full flex-col justify-between rounded-2xl border-2 bg-white/95 p-4 text-left shadow-xl transition-[transform,border-color,box-shadow] duration-300 ${
                  isSelected ? 'shadow-[#175CD3]/15' : 'shadow-[#101828]/8 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-md border px-2 py-0.5 font-mono text-xs font-bold"
                    style={{ backgroundColor: layer.bg, color: layer.accent, borderColor: layer.border }}
                  >
                    {layer.badge}
                  </span>
                  <span className="font-mono text-[10.5px] font-medium text-[#667085]">
                    {isSelected ? 'Selected' : 'Click to inspect'}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-bold text-[#101828]">{layer.title}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#475467]">
                    {layer.fields[0][1]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Selected Layer Inspection Detail Card */}
      <div className="lg:col-span-6 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#B2DDFF] bg-[#EFF8FF] px-3 py-1 text-xs font-semibold text-[#175CD3]">
          <Layers size={13} />
          Interactive 3D Layer Stack
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
          Peel open every packet, layer by layer.
        </h2>

        <p className="text-sm leading-relaxed text-[#475467]">
          {selected.summary}
        </p>

        <div className="card-surface overflow-hidden">
          <div
            className="flex items-center justify-between border-b border-[#EAECF0] px-4 py-3"
            style={{ backgroundColor: selected.bg }}
          >
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: selected.accent }}>
              {selected.badge} · {selected.title}
            </span>
            <button
              type="button"
              data-testid="toggle-stack-explode"
              onClick={() => setExpanded((prev) => !prev)}
              className="rounded-md border border-[#D0D5DD] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#344054] hover:bg-[#F9FAFB]"
            >
              {expanded ? 'Collapse 3D' : 'Explode 3D'}
            </button>
          </div>
          <dl className="divide-y divide-[#EAECF0] text-xs">
            {selected.fields.map(([key, value]) => (
              <div key={key} className="grid grid-cols-[140px_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[#667085]">{key}</dt>
                <dd className="font-mono font-semibold text-[#101828]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
