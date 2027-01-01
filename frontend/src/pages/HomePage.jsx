import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Fingerprint,
  GlobeHemisphereWest,
  Lightning,
  Play,
} from '@phosphor-icons/react';
import { ActionBadge } from '../components/common/ActionBadge.jsx';
import { AppLogo } from '../components/common/AppLogo.jsx';
import { ProtocolBadge } from '../components/common/ProtocolBadge.jsx';
import { SUPPORTED_APPS } from '../data/apps.js';
import { formatNumber } from '../services/api.js';

const PREVIEW_PACKETS = [
  { id: 1, app: 'YouTube', sni: 'rr1---sn-4g5ednss.googlevideo.com', proto: 'QUIC', flags: 'TLS 1.3', len: '1,248 B', action: 'FORWARD' },
  { id: 2, app: 'Netflix', sni: 'occ-0-1234.nflxso.net', proto: 'HTTPS', flags: 'PSH, ACK', len: '517 B', action: 'DROP' },
  { id: 3, app: 'Instagram', sni: 'graph.instagram.com', proto: 'HTTPS', flags: 'TLS 1.3', len: '428 B', action: 'LOG_ONLY' },
  { id: 4, app: 'GitHub', sni: 'github.com', proto: 'HTTPS', flags: 'PSH, ACK', len: '612 B', action: 'FORWARD' },
  { id: 5, app: 'TikTok', sni: 'api16-normal.tiktokv.com', proto: 'HTTPS', flags: 'SYN, ACK', len: '794 B', action: 'DROP' },
  { id: 6, app: 'Discord', sni: 'gateway.discord.gg', proto: 'TLS', flags: 'PSH, ACK', len: '384 B', action: 'FORWARD' },
];

export function HomePage({ activeScan, onNavigate, onRunSample, busy }) {
  const [pulseIdx, setPulseIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPulseIdx((prev) => (prev + 1) % PREVIEW_PACKETS.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  const stats = activeScan?.stats || {
    totalPackets: 14892,
    uniqueFlows: 846,
    droppedPackets: 1208,
    packetsPerSecond: 148200,
  };

  return (
    <div className="space-y-6">
      {/* Flat 2-Column Hero */}
      <section className="card-surface overflow-hidden">
        <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
          {/* Left Column */}
          <div className="space-y-5 lg:col-span-6">
            <button
              type="button"
              data-testid="hero-engine-badge"
              onClick={() => onNavigate('overview')}
              className="inline-flex items-center gap-2 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-1 text-xs font-semibold text-[#067647] transition-[background-color] duration-300 hover:bg-[#DCFAE6]"
            >
              <span className="h-2 w-2 rounded-full bg-[#12B76A] animate-pulse" />
              DPI engine online · 17 signatures
              <ArrowRight size={13} />
            </button>

            <h1 className="text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[#101828] sm:text-5xl">
              Enterprise packet intelligence, without the{' '}
              <span className="hero-text-gradient">packet noise.</span>
            </h1>

            <p className="max-w-[54ch] text-sm leading-relaxed text-[#475467] sm:text-base">
              Classify traffic at Layer 7, reconstruct bidirectional 5-tuple flows,
              extract TLS SNI hostnames, and inspect every firewall decision from a
              single capture to your entire edge.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <button
                type="button"
                data-testid="home-open-dashboard-button"
                onClick={() => onNavigate('overview')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#175CD3] px-4 py-2.5 text-base font-semibold text-white transition-[background-color,transform] duration-500 ease-spring hover:-translate-y-0.5 hover:bg-[#154FC7]"
              >
                Open overview dashboard
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                data-testid="home-run-sample-button"
                onClick={() => onRunSample('')}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-[#344054] underline-offset-4 transition-colors duration-300 hover:text-[#175CD3] hover:underline disabled:opacity-60"
              >
                <Play size={14} weight="fill" className="text-[#175CD3]" />
                Try sample PCAP
              </button>
            </div>
          </div>

          {/* Right Column: Live Packet Inspection Preview */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white">
              <div className="flex items-center justify-between border-b border-[#EAECF0] bg-[#F7F8FA] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#12B76A] animate-pulse" />
                  <span className="text-xs font-semibold text-[#344054]">Live packet inspection preview</span>
                </div>
                <span className="font-mono text-xs font-medium text-[#667085]">eth0 · TLS 1.3</span>
              </div>

              <div className="divide-y divide-[#EAECF0]">
                {PREVIEW_PACKETS.map((pkt, idx) => {
                  const highlighted = idx === pulseIdx;
                  return (
                    <button
                      key={pkt.id}
                      type="button"
                      data-testid={`hero-preview-row-${pkt.id}`}
                      onClick={() => onNavigate('packets')}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-[background-color] duration-300 ${
                        highlighted ? 'bg-[#EFF8FF]/70' : 'bg-white hover:bg-[#F7F8FA]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <AppLogo name={pkt.app} size={17} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#101828]">{pkt.app}</span>
                            <ProtocolBadge protocol={pkt.proto} className="py-0" />
                          </div>
                          <p className="truncate font-mono text-xs text-[#667085]">{pkt.sni}</p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="hidden whitespace-nowrap font-mono text-xs text-[#667085] sm:inline">{pkt.len}</span>
                        <ActionBadge action={pkt.action} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Clean 4-Metric Strip */}
        <div className="grid grid-cols-2 divide-y divide-[#EAECF0] border-t border-[#EAECF0] bg-[#F7F8FA] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-6 py-4">
            <p className="font-mono text-xl font-bold text-[#101828] sm:text-2xl">{formatNumber(stats.totalPackets)}</p>
            <p className="text-xs font-medium text-[#667085]">Packets inspected</p>
          </div>
          <div className="px-6 py-4">
            <p className="font-mono text-xl font-bold text-[#101828] sm:text-2xl">{formatNumber(stats.uniqueFlows)}</p>
            <p className="text-xs font-medium text-[#667085]">5-tuple flows tracked</p>
          </div>
          <div className="px-6 py-4">
            <p className="font-mono text-xl font-bold text-[#175CD3] sm:text-2xl">{SUPPORTED_APPS.length}</p>
            <p className="text-xs font-medium text-[#667085]">Layer 7 signatures</p>
          </div>
          <div className="px-6 py-4">
            <p className="font-mono text-xl font-bold text-[#067647] sm:text-2xl">99.98%</p>
            <p className="text-xs font-medium text-[#667085]">Header parse accuracy</p>
          </div>
        </div>
      </section>

      {/* Smooth Infinite 17-App Logo Marquee */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white py-3.5">
        <div className="marquee-mask overflow-hidden">
          <div className="marquee-track flex w-max animate-marquee items-center gap-3">
            {[...SUPPORTED_APPS, ...SUPPORTED_APPS].map((app, i) => (
              <div
                key={`${app.key}-${i}`}
                className="flex shrink-0 items-center gap-2 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-3 py-1.5"
              >
                <AppLogo name={app.name} size={16} boxed={false} />
                <span className="text-xs font-semibold text-[#344054]">{app.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Asymmetric 4-Column Bento Architecture Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <article className="card-surface p-6 md:col-span-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]">
            <GlobeHemisphereWest size={18} />
          </span>
          <h2 className="mt-3 text-base font-semibold text-[#101828]">TLS SNI & ClientHello parsing</h2>
          <p className="mt-1 max-w-[54ch] text-sm leading-relaxed text-[#475467]">
            Extract encrypted destination hostnames, negotiated TLS versions, and ALPN protocols
            straight from handshake payloads without terminating traffic.
          </p>
        </article>

        <article className="card-surface p-5 pb-6">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]">
            <Cpu size={18} />
          </span>
          <h2 className="mt-3 text-sm font-semibold text-[#101828]">DNS, HTTP & IPv6 dissection</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#475467]">
            Decode Ethernet II, 802.1Q VLAN, IPv4/IPv6, TCP/UDP/ICMP, HTTP Host headers, and DNS queries.
          </p>
        </article>

        <article className="card-surface p-5 pb-6">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]">
            <Fingerprint size={18} />
          </span>
          <h2 className="mt-3 text-sm font-semibold text-[#101828]">Stateful policy enforcement</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#475467]">
            Apply DROP and LOG_ONLY rules for IPs, ports, protocols, apps, and wildcard domains with re-run deltas.
          </p>
        </article>
      </section>

      {/* Balanced 18-Slot Monitored Application Inventory */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#101828] sm:text-xl">
              Monitored application inventory
            </h2>
            <p className="text-xs text-[#475467] sm:text-sm">
              17 Layer 7 brand signatures classified automatically with full color SVG logos across every screen.
            </p>
          </div>
          <button
            type="button"
            data-testid="home-manage-rules-button"
            onClick={() => onNavigate('rules')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#175CD3] transition-colors duration-300 hover:text-[#1138A6]"
          >
            Configure firewall rules
            <Lightning size={13} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SUPPORTED_APPS.map((app) => (
            <button
              key={app.key}
              type="button"
              data-testid={`home-app-card-${app.key}`}
              onClick={() => onNavigate('flows', { app: app.name })}
              className="card-surface flex flex-col justify-between gap-3 p-4 text-left transition-[border-color,box-shadow,transform] duration-500 ease-spring hover:-translate-y-0.5 hover:border-[#B2DDFF]"
            >
              <div className="flex items-start justify-between gap-2">
                <AppLogo name={app.name} size={20} />
                <ActionBadge action={app.defaultAction} />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#101828]">{app.name}</span>
                  <span className="font-mono text-xs text-[#667085]">{app.ports}</span>
                </div>
                <p className="text-xs text-[#475467]">{app.category}</p>
                <p className="mt-2 truncate rounded-md border border-[#EAECF0] bg-[#F7F8FA] px-2 py-1 font-mono text-xs text-[#475467]">
                  {app.sampleSni}
                </p>
              </div>
            </button>
          ))}

          {/* Balanced 18th Slot CTA */}
          <button
            type="button"
            onClick={() => onNavigate('rules')}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-[#B2DDFF] bg-[#EFF8FF] p-4 text-left transition-[border-color,background-color,transform] duration-500 ease-spring hover:-translate-y-0.5 hover:border-[#175CD3] hover:bg-[#D1E9FF]/50"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#175CD3] text-white">
                <Fingerprint size={18} />
              </span>
              <ArrowRight size={16} className="text-[#175CD3]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#175CD3]">Add custom rule</p>
              <p className="text-xs text-[#475467]">Block IP, port, protocol, app, or wildcard domain</p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
