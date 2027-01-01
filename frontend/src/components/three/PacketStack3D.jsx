import { useState } from 'react';
import { Stack } from '@phosphor-icons/react';

const STACK_LAYERS = [
  {
    id: 'l7',
    badge: 'L7',
    title: 'TLS ClientHello / SNI',
    accent: '#067647',
    bg: '#ECFDF3',
    border: '#ABEFC6',
    fields: [
      ['SNI hostname', 'www.youtube.com'],
      ['TLS version', 'TLS 1.3 (0x0304)'],
      ['ALPN', 'h2, http/1.1'],
      ['Action', 'FORWARD / DROP'],
    ],
    summary: 'Deep payload inspection reads plaintext SNI, HTTP Host headers, and DNS queries before applying policy rules.',
  },
  {
    id: 'l4',
    badge: 'L4',
    title: 'TCP / UDP transport',
    accent: '#5925DC',
    bg: '#F4F3FF',
    border: '#D9D6FE',
    fields: [
      ['Src / dst port', '49241 → 443'],
      ['Flags', 'SYN, ACK, PSH'],
      ['Window size', '65,535 bytes'],
      ['Flow tracking', 'Bidirectional 5-tuple'],
    ],
    summary: 'Tracks sequence numbers, TCP lifecycle state, and port pairs to group individual packets into conversations.',
  },
  {
    id: 'l3',
    badge: 'L3',
    title: 'IPv4 / IPv6 routing',
    accent: '#175CD3',
    bg: '#EFF8FF',
    border: '#B2DDFF',
    fields: [
      ['Source IP', '192.168.1.22'],
      ['Destination IP', '142.250.185.110'],
      ['TTL / hop limit', '64'],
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
      ['VLAN tag', '802.1Q supported'],
    ],
    summary: 'Reads raw binary frames directly from LE/BE microsecond or nanosecond PCAP files with strict bounds validation.',
  },
];

export function PacketStack3D() {
  const [selectedId, setSelectedId] = useState('l7');
  const [expanded, setExpanded] = useState(true);
  const selected = STACK_LAYERS.find((layer) => layer.id === selectedId) || STACK_LAYERS[0];

  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
      {/* Left: Interactive 3D Isometric Stack */}
      <div
        className="flex min-h-[360px] items-center justify-center px-6 lg:col-span-6"
        onMouseEnter={() => setExpanded(true)}
      >
        <div
          data-testid="packet-stack-3d"
          className="packet-stack-stage relative h-[280px] w-full max-w-[22.5rem]"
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
                className={`packet-stack-plate absolute inset-x-0 top-12 flex h-36 w-full flex-col justify-between rounded-2xl border-2 bg-white/95 px-5 py-4 text-left shadow-[0_12px_28px_-12px_rgba(16,24,40,0.14)] transition-[transform,border-color,box-shadow] duration-500 ease-spring ${
                  isSelected ? 'shadow-[0_16px_32px_-12px_rgba(23,92,211,0.2)]' : 'hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="rounded-md border px-2 py-0.5 font-mono text-xs font-bold"
                    style={{ backgroundColor: layer.bg, color: layer.accent, borderColor: layer.border }}
                  >
                    {layer.badge}
                  </span>
                  <span className="shrink-0 font-mono text-xs font-medium text-[#667085]">
                    {isSelected ? 'Active' : 'Inspect'}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-bold text-[#101828]">{layer.title}</p>
                  <p className="mt-0.5 font-mono text-xs text-[#475467]">
                    {layer.fields[0][1]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Selected Layer Inspection Detail Card */}
      <div className="space-y-4 lg:col-span-6">
        <div className="inline-flex items-center gap-2 rounded-md border border-[#B2DDFF] bg-[#EFF8FF] px-3 py-1 text-xs font-semibold text-[#175CD3]">
          <Stack size={14} />
          Interactive 3D layer stack
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
          Peel open every packet, layer by layer.
        </h2>

        <p className="max-w-[54ch] text-sm leading-relaxed text-[#475467]">
          {selected.summary}
        </p>

        <div className="card-surface overflow-hidden">
          <div
            className="flex items-center justify-between border-b border-[#EAECF0] px-4 py-3"
            style={{ backgroundColor: selected.bg }}
          >
            <span className="text-xs font-semibold tracking-wide" style={{ color: selected.accent }}>
              {selected.badge} · {selected.title}
            </span>
            <button
              type="button"
              data-testid="toggle-stack-explode"
              onClick={() => setExpanded((prev) => !prev)}
              className="rounded-md border border-[#D0D5DD] bg-white px-2.5 py-1 text-xs font-semibold text-[#344054] transition-[background-color] duration-300 hover:bg-[#F7F8FA]"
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
