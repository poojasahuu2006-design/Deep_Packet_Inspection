import { ArrowRight, Play, ShieldCheck } from 'lucide-react';
import { ActionBadge } from '../components/common/ActionBadge.jsx';
import { AppLogo } from '../components/common/AppLogo.jsx';
import { BrandLogo } from '../components/common/BrandLogo.jsx';
import { NetworkGlobe3D } from '../components/three/NetworkGlobe3D.jsx';
import { PacketStack3D } from '../components/three/PacketStack3D.jsx';
import { SUPPORTED_APPS } from '../data/apps.js';
import { formatNumber } from '../services/api.js';

export function LandingPage({ mode, activeScan, onEnterDashboard, onRunSample, busy }) {
  const stats = activeScan?.stats || {
    totalPackets: 14892,
    uniqueFlows: 846,
    droppedPackets: 1208,
    packetsPerSecond: 148200,
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#101828]">
      {/* Clean Minimal Sticky Landing Navbar (No Sidebar!) */}
      <header className="sticky top-0 z-30 border-b border-[#E4E7EC] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={36} />
            <div>
              <span className="block text-sm font-bold leading-tight tracking-tight text-[#101828]">
                Deep Packet Inspection
              </span>
              <span className="block text-[11px] font-medium text-[#667085]">
                MERN Telemetry Studio
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#475467] md:flex">
            <a href="#overview" className="transition-colors hover:text-[#175CD3]">Overview</a>
            <a href="#layers" className="transition-colors hover:text-[#175CD3]">3D Layers</a>
            <a href="#apps" className="transition-colors hover:text-[#175CD3]">17 Apps</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium sm:inline-flex ${
                mode === 'live'
                  ? 'border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]'
                  : 'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  mode === 'live' ? 'bg-[#12B76A]' : 'bg-[#F79009]'
                }`}
              />
              {mode === 'live' ? 'Live API' : 'Demo Mode'}
            </span>

            <button
              type="button"
              data-testid="landing-nav-open-dashboard"
              onClick={() => onEnterDashboard('overview')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#175CD3] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-[background-color,box-shadow] duration-150 hover:bg-[#154FC7] hover:shadow sm:text-sm"
            >
              Open Dashboard
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Real 3D Light Network Globe */}
      <section id="overview" className="relative overflow-hidden border-b border-[#E4E7EC] bg-white">
        <div className="hero-dot-grid pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="hero-mist pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-1 text-xs font-semibold text-[#067647]">
                <span className="h-2 w-2 rounded-full bg-[#12B76A] animate-pulse" />
                DPI Engine Online · Real-time L7 Analysis
              </div>

              <h1 className="text-4xl font-bold leading-[1.06] tracking-tight text-[#101828] sm:text-5xl lg:text-6xl">
                Inspect every packet, without the{' '}
                <span className="bg-gradient-to-r from-[#175CD3] to-[#444CE7] bg-clip-text text-transparent">
                  noise.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#475467]">
                Analyze binary PCAP captures across Ethernet, IPv4/IPv6, TCP/UDP, and TLS ClientHello
                SNI — then jump straight into your interactive flow explorer and firewall dashboard.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  data-testid="landing-enter-dashboard-button"
                  onClick={() => onEnterDashboard('overview')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#175CD3] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#175CD3]/20 transition-[background-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#154FC7] hover:shadow-lg"
                >
                  Open Dashboard
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  data-testid="landing-try-sample-button"
                  onClick={() => onRunSample('')}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D0D5DD] bg-white px-6 py-3 text-sm font-semibold text-[#344054] shadow-sm transition-[background-color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[#98A2B3] hover:bg-[#F9FAFB] disabled:opacity-60"
                >
                  <Play size={14} className="fill-[#101828] text-[#101828]" />
                  Try Sample PCAP
                </button>
              </div>

              {/* Compact Metrics Row */}
              <div className="grid grid-cols-2 gap-4 border-t border-[#EAECF0] pt-6 sm:grid-cols-4">
                <div>
                  <p className="font-mono text-xl font-bold text-[#101828]">{formatNumber(stats.totalPackets)}</p>
                  <p className="text-xs text-[#667085]">Packets</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-bold text-[#101828]">{formatNumber(stats.uniqueFlows)}</p>
                  <p className="text-xs text-[#667085]">5-Tuple Flows</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-bold text-[#175CD3]">{SUPPORTED_APPS.length}</p>
                  <p className="text-xs text-[#667085]">Apps Tracked</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-bold text-[#067647]">99.98%</p>
                  <p className="text-xs text-[#667085]">Accuracy</p>
                </div>
              </div>
            </div>

            {/* Right: Interactive 3D Light Network Globe */}
            <div className="lg:col-span-6">
              <NetworkGlobe3D />
            </div>
          </div>
        </div>
      </section>

      {/* Smooth 17-App Logo Marquee Strip */}
      <section className="overflow-hidden border-b border-[#E4E7EC] bg-[#F9FAFB] py-4">
        <div className="marquee-mask overflow-hidden">
          <div className="marquee-track flex w-max animate-marquee items-center gap-3">
            {[...SUPPORTED_APPS, ...SUPPORTED_APPS].map((app, i) => (
              <div
                key={`${app.key}-${i}`}
                className="flex shrink-0 items-center gap-2 rounded-lg border border-[#E4E7EC] bg-white px-3.5 py-2 shadow-sm"
              >
                <AppLogo name={app.name} size={17} boxed={false} />
                <span className="text-xs font-semibold text-[#344054]">{app.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3D Exploding Packet Layer Stack Section */}
      <section id="layers" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <PacketStack3D />
      </section>

      {/* 17 Monitored Apps Grid */}
      <section id="apps" className="border-t border-[#E4E7EC] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
                17 Classified Applications
              </h2>
              <p className="mt-1 text-sm text-[#475467]">
                Full-color offline SVG brand marks carried across flows, packets, charts, and firewall rules.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnterDashboard('rules')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#175CD3] hover:text-[#1138A6]"
            >
              Manage blocking rules
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {SUPPORTED_APPS.map((app) => (
              <button
                key={app.key}
                type="button"
                data-testid={`landing-app-card-${app.key}`}
                onClick={() => onEnterDashboard('flows', { app: app.name })}
                className="card-surface flex items-center justify-between gap-3 p-3.5 text-left transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-[#B2DDFF] hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <AppLogo name={app.name} size={19} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#101828]">{app.name}</p>
                    <p className="truncate text-xs text-[#667085]">{app.category}</p>
                  </div>
                </div>
                <ActionBadge action={app.defaultAction} className="shrink-0 px-2 py-0 text-[10px]" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Closing CTA Banner */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#B2DDFF] bg-gradient-to-r from-[#EFF8FF] via-white to-[#EEF4FF] p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#175CD3] text-white">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h3 className="text-xl font-bold text-[#101828]">Ready to inspect live captures?</h3>
              <p className="mt-1 text-sm text-[#475467]">
                Enter the full dashboard workspace for charts, 5-tuple flows, hex dissection, and rule re-runs.
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="landing-footer-cta"
            onClick={() => onEnterDashboard('overview')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#175CD3] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-[#154FC7]"
          >
            Enter Dashboard Workspace
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
