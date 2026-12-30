import { useEffect, useState } from 'react';

export function PondRipple() {
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const handlePointerDown = (e) => {
      if (e.button !== 0) return;
      const id = `${Date.now()}-${Math.random()}`;
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 720);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  if (ripples.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {ripples.map((ripple) => (
        <span key={ripple.id}>
          <span
            className="sonar-ripple"
            style={{ left: ripple.x, top: ripple.y }}
          />
          <span
            className="sonar-ripple sonar-ripple-delay"
            style={{ left: ripple.x, top: ripple.y }}
          />
        </span>
      ))}
    </div>
  );
}
