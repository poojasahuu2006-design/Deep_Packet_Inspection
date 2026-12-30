import { useMemo } from 'react';

const SHARD_SHAPES = [
  '0% 0%, 100% 22%, 58% 100%',
  '15% 0%, 100% 38%, 42% 96%, 0% 56%',
  '50% 0%, 100% 100%, 0% 72%',
  '0% 18%, 85% 0%, 100% 78%, 26% 100%',
];

export function GlassShatter({ burst }) {
  const shards = useMemo(() => {
    if (!burst) return [];
    const list = [];
    for (let i = 0; i < 16; i += 1) {
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
      const dist = 56 + Math.random() * 145;
      list.push({
        id: `${burst.id}-${i}`,
        dx: `${Math.round(Math.cos(angle) * dist)}px`,
        dy: `${Math.round(Math.sin(angle) * dist + 38)}px`,
        rot: `${Math.round((Math.random() - 0.5) * 420)}deg`,
        w: `${Math.round(11 + Math.random() * 15)}px`,
        h: `${Math.round(9 + Math.random() * 13)}px`,
        dur: `${(0.5 + Math.random() * 0.3).toFixed(2)}s`,
        poly: SHARD_SHAPES[i % SHARD_SHAPES.length],
      });
    }
    return list;
  }, [burst]);

  if (!burst) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
      style={{ '--sx': `${burst.x}px`, '--sy': `${burst.y}px` }}
    >
      <span className="shatter-ring" />
      {shards.map((shard) => (
        <span
          key={shard.id}
          className="shatter-shard"
          style={{
            '--dx': shard.dx,
            '--dy': shard.dy,
            '--rot': shard.rot,
            '--sw': shard.w,
            '--sh': shard.h,
            '--dur': shard.dur,
            '--poly': shard.poly,
          }}
        />
      ))}
    </div>
  );
}
