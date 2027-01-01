import { useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Fingerprint,
  List,
  Play,
  X,
} from '@phosphor-icons/react';
import { ActionBadge } from '../components/common/ActionBadge.jsx';
import { AppLogo } from '../components/common/AppLogo.jsx';
import { BrandLogo } from '../components/common/BrandLogo.jsx';
import { ScrollReveal } from '../components/common/ScrollReveal.jsx';
import { NetworkGlobe3D } from '../components/three/NetworkGlobe3D.jsx';
import { PacketStack3D } from '../components/three/PacketStack3D.jsx';
import { SUPPORTED_APPS } from '../data/apps.js';
import { formatNumber } from '../services/api.js';

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#layers', label: '3D layers' },
  { href: '#apps', label: '17 apps' },
];

export function LandingPage({ mode, activeScan, onEnterDashboard, onRunSample, busy }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const stats = activeScan?.stats || {
    totalPackets: 14892,
    uniqueFlows: 846,
    droppedPackets: 1208,
    packetsPerSecond: 148200,
  };

  return (
    <div id="top" className="surface-grain min-h-[100dvh] bg-[#F7F8FA] text-[#101828]">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-toast focus:rounded-lg focus:bg-[#175CD3] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Floating Translucent Pill Navbar */}
      <div className="sticky top-3 z-nav px-3 sm:px-6">
        <header className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-2xl border border-[#E4E7EC]/90 bg-white/85 px-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_-12px_rgba(16,24,40,0.08)] backdrop-blur-md sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <BrandLogo size={34} />
            <div>
              <span className="block text-sm font-bold leading-tight tracking-tight text-[#101828]">
                Deep Packet Inspection
              </span>
              <span className="block text-xs font-medium text-[#667085]">
                Telemetry studio
              </span>
            </div>
          </a>

          <nav aria-label="Landing navigation" className="hidden items-center gap-6 text-sm font-medium text-[#475467] md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors duration-300 hover:text-[#175CD3]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium sm:inline-flex ${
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
              {mode === 'live' ? 'Live API' : 'Demo mode'}
            </span>

            <button
              type="button"
              data-testid="landing-nav-open-dashboard"
              onClick={() => onEnterDashboard('overview')}
              className="hidden items-center gap-1.5 rounded-lg bg-[#175CD3] px-3 py-2 text-sm font-semibold text-white transition-[background-color,box-shadow] duration-300 hover:bg-[#154FC7] hover:shadow-sm sm:inline-flex"
            >
              Open dashboard
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E7EC] text-[#344054] transition-[background-color] duration-300 hover:bg-[#F7F8FA] md:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              <span
                className={`inline-flex transition-transform duration-300 ease-spring ${
                  mobileMenuOpen ? 'rotate-90' : 'rotate-0'
                }`}
              >
                {mobileMenuOpen ? <X size={18} /> : <List size={18} />}
              </span>
            </button>
          </div>
        </header>
      </div>

      {/* Full-Height Mobile Navigation Panel */}
      <div
        className={`fixed inset-0 z-sidebar bg-white/95 backdrop-blur-md transition-[opacity,transform] duration-500 ease-spring md:hidden ${
          mobileMenuOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={34} />
                <span className="text-sm font-bold text-[#101828]">Deep Packet Inspection</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E7EC] text-[#344054]"
                aria-label="Close navigation menu"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-3">
              {NAV_LINKS.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ transitionDelay: mobileMenuOpen ? `${idx * 60}ms` : '0ms' }}
                  className={`rounded-xl px-4 py-3 text-xl font-semibold text-[#101828] transition-[opacity,transform,background-color] duration-300 ease-spring hover:bg-[#F7F8FA] ${
                    mobileMenuOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onEnterDashboard('overview');
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#175CD3] px-4 py-3 text-base font-semibold text-white transition-[background-color] duration-300 hover:bg-[#154FC7]"
          >
            Open dashboard
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <main id="landing-main">
        {/* Hero Section (Flat White Surface + Subtle Grain, Zero Gradients) */}
        <section id="overview" className="border-b border-[#E4E7EC] bg-white pt-6">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {/* Left Copy */}
              <div className="max-w-[680px] space-y-6 lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-1 text-xs font-semibold text-[#067647]">
                  <span className="h-2 w-2 rounded-full bg-[#12B76A] animate-pulse" />
                  Engine online · Real time Layer 7 analysis
                </div>

                <h1 className="text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-[#101828] sm:text-5xl lg:text-6xl">
                  Inspect every packet, without the{' '}
                  <span className="hero-text-gradient">noise.</span>
                </h1>

                <p className="max-w-[54ch] text-base leading-relaxed text-[#475467]">
                  Parse binary PCAP captures across Ethernet, IPv4, IPv6, TCP, UDP, and TLS ClientHello
                  SNI. Trace every flow and enforce blocking rules from one focused workspace.
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <button
                    type="button"
                    data-testid="landing-enter-dashboard-button"
                    onClick={() => onEnterDashboard('overview')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#175CD3] px-4 py-2.5 text-base font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.06),0_6px_18px_-6px_rgba(23,92,211,0.45)] transition-[background-color,transform,box-shadow] duration-500 ease-spring hover:-translate-y-0.5 hover:bg-[#154FC7]"
                  >
                    Open dashboard
                    <ArrowRight size={17} />
                  </button>

                  <button
                    type="button"
                    data-testid="landing-try-sample-button"
                    onClick={() => onRunSample('')}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-[#344054] underline-offset-4 transition-[color] duration-300 hover:text-[#175CD3] hover:underline disabled:opacity-60"
                  >
                    <Play size={14} weight="fill" className="text-[#175CD3]" />
                    Run sample capture
                  </button>
                </div>

                {/* Compact Metrics Row */}
                <div className="grid grid-cols-2 gap-6 border-t border-[#EAECF0] pt-6 sm:grid-cols-4">
                  <div>
                    <p className="font-mono text-xl font-bold text-[#101828]">{formatNumber(stats.totalPackets)}</p>
                    <p className="text-xs text-[#667085]">Packets</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-bold text-[#101828]">{formatNumber(stats.uniqueFlows)}</p>
                    <p className="text-xs text-[#667085]">5-tuple flows</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-bold text-[#175CD3]">{SUPPORTED_APPS.length}</p>
                    <p className="text-xs text-[#667085]">Apps tracked</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-bold text-[#067647]">99.98%</p>
                    <p className="text-xs text-[#667085]">Parse accuracy</p>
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
        <section className="overflow-hidden border-b border-[#E4E7EC] bg-[#F7F8FA] py-4">
          <div className="marquee-mask overflow-hidden">
            <div className="marquee-track flex w-max animate-marquee items-center gap-3">
              {[...SUPPORTED_APPS, ...SUPPORTED_APPS].map((app, i) => (
                <div
                  key={`${app.key}-${i}`}
                  className="flex shrink-0 items-center gap-2 rounded-lg border border-[#E4E7EC] bg-white px-3.5 py-2"
                >
                  <AppLogo name={app.name} size={17} boxed={false} />
                  <span className="text-xs font-semibold text-[#344054]">{app.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive 3D Exploding Packet Layer Stack Section */}
        <section id="layers" className="mx-auto max-w-7xl px-5 py-16 pb-20 sm:px-8 sm:py-20 sm:pb-24">
          <ScrollReveal>
            <PacketStack3D />
          </ScrollReveal>
        </section>

        {/* 17 Monitored Apps Grid + Balanced Action Card (18 Slots, 0 Orphans) */}
        <section id="apps" className="border-t border-[#E4E7EC] bg-white">
          <div className="mx-auto max-w-7xl px-5 py-16 pb-20 sm:px-8 sm:py-20 sm:pb-24">
            <ScrollReveal>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
                    17 classified applications
                  </h2>
                  <p className="mt-1 max-w-[60ch] text-sm text-[#475467]">
                    Offline SVG brand marks carried consistently across flows, packets, charts, and firewall rules.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterDashboard('rules')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#175CD3] transition-colors duration-300 hover:text-[#1138A6]"
                >
                  Manage blocking rules
                  <ArrowRight size={15} />
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={80}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {SUPPORTED_APPS.map((app) => (
                  <button
                    key={app.key}
                    type="button"
                    data-testid={`landing-app-card-${app.key}`}
                    onClick={() => onEnterDashboard('flows', { app: app.name })}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#EAECF0] bg-[#F7F8FA] p-4 text-left transition-[background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[#B2DDFF] hover:bg-white"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <AppLogo name={app.name} size={19} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#101828]">{app.name}</p>
                        <p className="truncate text-xs text-[#667085]">{app.category}</p>
                      </div>
                    </div>
                    <ActionBadge action={app.defaultAction} className="shrink-0" />
                  </button>
                ))}

                {/* Balanced 18th Slot CTA */}
                <button
                  type="button"
                  onClick={() => onEnterDashboard('rules')}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#B2DDFF] bg-[#EFF8FF] p-4 text-left transition-[background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[#175CD3] hover:bg-[#D1E9FF]/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#175CD3] text-white">
                      <Fingerprint size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#175CD3]">Custom policy rules</p>
                      <p className="truncate text-xs text-[#475467]">Block IP, port, protocol, or domain</p>
                    </div>
                  </div>
                  <ArrowRight size={16} className="shrink-0 text-[#175CD3]" />
                </button>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Clean Flat Closing CTA Banner */}
        <section className="mx-auto max-w-7xl px-5 py-16 pb-20 sm:px-8">
          <ScrollReveal>
            <div className="card-surface flex flex-wrap items-center justify-between gap-6 p-8">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#175CD3] text-white">
                  <Fingerprint size={22} />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-[#101828]">Ready to inspect live captures?</h3>
                  <p className="mt-1 max-w-[54ch] text-sm text-[#475467]">
                    Enter the workspace for charts, 5-tuple flows, hex payload dissection, and rule re-run comparisons.
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-testid="landing-footer-cta"
                onClick={() => onEnterDashboard('overview')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#175CD3] px-4 py-2.5 text-base font-semibold text-white transition-[background-color,transform] duration-500 ease-spring hover:-translate-y-0.5 hover:bg-[#154FC7]"
              >
                Enter dashboard workspace
                <ArrowRight size={17} />
              </button>
            </div>
          </ScrollReveal>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#E4E7EC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-xs text-[#667085] sm:px-8">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={26} />
            <span className="font-semibold text-[#344054]">Deep Packet Inspection</span>
            <span>·</span>
            <span>Open source MIT license</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#overview" className="transition-colors duration-300 hover:text-[#101828]">Overview</a>
            <a href="#layers" className="transition-colors duration-300 hover:text-[#101828]">3D layers</a>
            <a href="#apps" className="transition-colors duration-300 hover:text-[#101828]">Applications</a>
            <a
              href="https://github.com/poojasahuu2006-design/Deep_Packet_Inspection"
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-300 hover:text-[#101828]"
            >
              GitHub
            </a>
            <a
              href="#top"
              className="inline-flex items-center gap-1 font-medium text-[#344054] transition-colors duration-300 hover:text-[#175CD3]"
            >
              Top
              <ArrowUp size={12} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
