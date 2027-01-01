import { useEffect, useRef, useState } from 'react';
import createGlobe from 'cobe';
import { ActionBadge } from '../common/ActionBadge.jsx';
import { AppLogo } from '../common/AppLogo.jsx';

const EDGE_ORIGIN = [20.5937, 78.9629]; // India edge node

const GLOBAL_NODES = [
  { id: 'edge', location: EDGE_ORIGIN, size: 0.085, color: [0.09, 0.36, 0.83] },
  { id: 'google', location: [37.422, -122.084], size: 0.06, color: [0.09, 0.36, 0.83] },
  { id: 'netflix', location: [37.235, -121.962], size: 0.055, color: [0.85, 0.18, 0.13] },
  { id: 'cloudflare', location: [51.507, -0.127], size: 0.055, color: [0.95, 0.5, 0.12] },
  { id: 'telegram', location: [52.367, 4.904], size: 0.05, color: [0.15, 0.65, 0.89] },
  { id: 'spotify', location: [59.329, 18.068], size: 0.05, color: [0.11, 0.72, 0.33] },
  { id: 'tiktok', location: [1.352, 103.819], size: 0.06, color: [0.85, 0.18, 0.13] },
  { id: 'github', location: [40.712, -74.006], size: 0.055, color: [0.09, 0.36, 0.83] },
  { id: 'tokyo', location: [35.676, 139.65], size: 0.05, color: [0.09, 0.36, 0.83] },
];

const TRAFFIC_ARCS = [
  { id: 'a1', from: EDGE_ORIGIN, to: [37.422, -122.084], color: [0.09, 0.36, 0.83] },
  { id: 'a2', from: EDGE_ORIGIN, to: [37.235, -121.962], color: [0.85, 0.18, 0.13] },
  { id: 'a3', from: EDGE_ORIGIN, to: [51.507, -0.127], color: [0.09, 0.36, 0.83] },
  { id: 'a4', from: EDGE_ORIGIN, to: [1.352, 103.819], color: [0.85, 0.18, 0.13] },
  { id: 'a5', from: EDGE_ORIGIN, to: [40.712, -74.006], color: [0.09, 0.36, 0.83] },
  { id: 'a6', from: EDGE_ORIGIN, to: [52.367, 4.904], color: [0.15, 0.65, 0.89] },
  { id: 'a7', from: EDGE_ORIGIN, to: [59.329, 18.068], color: [0.11, 0.72, 0.33] },
  { id: 'a8', from: EDGE_ORIGIN, to: [35.676, 139.65], color: [0.09, 0.36, 0.83] },
];

export function NetworkGlobe3D() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerDownRef = useRef(null);
  const phiRef = useRef(3.25);
  const dragDeltaRef = useRef(0);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    let globe = null;
    let rafId = null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = Math.max(280, Math.min(480, Math.floor(container.clientWidth || 440)));

    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width: size,
        height: size,
        phi: phiRef.current,
        theta: 0.28,
        dark: 0,
        diffuse: 1.15,
        mapSamples: 14000,
        mapBrightness: 3.6,
        mapBaseBrightness: 0.04,
        baseColor: [0.96, 0.97, 1],
        markerColor: [0.09, 0.36, 0.83],
        glowColor: [0.88, 0.91, 0.96],
        opacity: 0.96,
        markers: GLOBAL_NODES,
        arcs: TRAFFIC_ARCS,
        arcColor: [0.09, 0.36, 0.83],
        arcWidth: 0.55,
        arcHeight: 0.28,
        markerElevation: 0.02,
      });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const animate = (now) => {
      if (pointerDownRef.current === null && !reducedMotion) {
        phiRef.current += 0.0038;
      }
      const cycle = ((now * 0.00055) % 1.4) / 1.4;
      const animatedArcs = TRAFFIC_ARCS.map((arc, idx) => {
        const phase = (cycle + idx * 0.14) % 1;
        const tail = Math.max(0, phase - 0.55);
        return {
          ...arc,
          progress: reducedMotion ? 1 : [tail, Math.min(1, phase + 0.15)],
        };
      });

      globe.update({
        phi: phiRef.current + dragDeltaRef.current,
        arcs: animatedArcs,
      });

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    const onPointerDown = (e) => {
      pointerDownRef.current = e.clientX;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (pointerDownRef.current === null) return;
      const delta = e.clientX - pointerDownRef.current;
      dragDeltaRef.current = delta * 0.006;
    };

    const onPointerUp = () => {
      if (pointerDownRef.current !== null) {
        phiRef.current += dragDeltaRef.current;
        dragDeltaRef.current = 0;
        pointerDownRef.current = null;
        canvas.style.cursor = 'grab';
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      globe?.destroy();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="network-globe-3d"
      className="relative mx-auto flex aspect-square w-full max-w-[29rem] items-center justify-center"
    >
      {/* Flat architectural tonal ring behind the 3D globe (no gradient blur) */}
      <div
        className="pointer-events-none absolute inset-6 rounded-full bg-[#F7F8FA] ring-1 ring-[#EAECF0]"
        aria-hidden="true"
      />

      {webglError ? (
        <div className="relative flex h-72 w-72 flex-col items-center justify-center rounded-full border border-[#B2DDFF] bg-white p-6 text-center shadow-[0_8px_24px_-12px_rgba(16,24,40,0.1)]">
          <span className="text-sm font-semibold text-[#101828]">Global DPI edge map</span>
          <span className="mt-1 text-xs text-[#667085]">17 Layer 7 applications tracked across TLS 1.3 and QUIC</span>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className="relative h-full w-full cursor-grab select-none touch-none"
          aria-label="Interactive 3D network traffic globe showing forwarded blue and dropped red routes"
        />
      )}

      {/* Floating telemetry badges on Tailwind type scale */}
      <div className="float-badge-slow pointer-events-none absolute left-0 top-10 hidden items-center gap-2.5 rounded-xl border border-[#E4E7EC] bg-white/95 px-3 py-2 shadow-[0_4px_16px_-6px_rgba(16,24,40,0.1)] sm:flex">
        <AppLogo name="YouTube" size={16} boxed={false} />
        <div className="leading-tight">
          <p className="text-xs font-semibold text-[#101828]">YouTube</p>
          <p className="font-mono text-xs text-[#067647]">QUIC · FORWARD</p>
        </div>
      </div>

      <div className="float-badge-alt pointer-events-none absolute right-0 top-20 hidden items-center gap-2.5 rounded-xl border border-[#FECDCA] bg-white/95 px-3 py-2 shadow-[0_4px_16px_-6px_rgba(16,24,40,0.1)] sm:flex">
        <AppLogo name="Netflix" size={16} boxed={false} />
        <div className="leading-tight">
          <p className="text-xs font-semibold text-[#101828]">Netflix</p>
          <ActionBadge action="DROP" className="mt-0.5 px-1.5 py-0" />
        </div>
      </div>

      <div className="float-badge-slow pointer-events-none absolute bottom-10 left-2 hidden items-center gap-2.5 rounded-xl border border-[#E4E7EC] bg-white/95 px-3 py-2 shadow-[0_4px_16px_-6px_rgba(16,24,40,0.1)] sm:flex">
        <AppLogo name="GitHub" size={16} boxed={false} />
        <div className="leading-tight">
          <p className="text-xs font-semibold text-[#101828]">GitHub</p>
          <p className="font-mono text-xs text-[#175CD3]">TLS 1.3 · 443</p>
        </div>
      </div>

      <p className="pointer-events-none absolute bottom-0 rounded-md border border-[#E4E7EC] bg-white/95 px-3 py-1 font-mono text-xs font-medium text-[#667085] shadow-sm">
        Drag to rotate · Blue forward · Red drop
      </p>
    </div>
  );
}
