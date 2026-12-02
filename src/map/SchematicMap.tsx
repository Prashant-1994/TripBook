import { useEffect, useMemo, useRef, useState } from 'react';
import type { MapProps } from './MapProvider';

/**
 * Fallback map that needs no tiles: pins placed by real coordinates on a plain background.
 * Used until a Protomaps file (or MapTiler key) is configured.
 */
export default function SchematicMap({ pins, onPinClick, height = 420, ariaLabel }: MapProps) {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const H = height, pad = 44;

  const pos = useMemo(() => {
    if (!pins.length) return new Map<string, { x: number; y: number }>();
    const lats = pins.map((p) => p.lat), lngs = pins.map((p) => p.lng);
    const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
    const k = Math.cos((midLat * Math.PI) / 180);
    const x0 = Math.min(...lngs) * k, x1 = Math.max(...lngs) * k;
    const y0 = Math.min(...lats), y1 = Math.max(...lats);
    // Never zoom in tighter than ~2 km across, so a single pin sits in the middle.
    const spanX = Math.max(x1 - x0, 0.02), spanY = Math.max(y1 - y0, 0.02);
    const legend = 34; // room kept clear for the key at the bottom
    const s = Math.min((W - 2 * pad) / spanX, (H - 2 * pad - legend) / spanY);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return new Map(pins.map((p) => [p.id, { x: W / 2 + (p.lng * k - cx) * s, y: (H - legend) / 2 - (p.lat - cy) * s }]));
  }, [pins, W, H]);

  const ordered = [...pins].sort((a, b) => Number(!!a.active) - Number(!!b.active));

  return (
    <div ref={box} className="relative overflow-hidden rounded-2xl bg-sea" style={{ height }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="block">
        <rect x="14" y="14" width={W - 28} height={H - 28} rx="28" fill="var(--color-land)" />
        {[1, 2, 3].map((i) => (
          <line key={i} x1="14" x2={W - 14} y1={(i * H) / 4} y2={(i * H) / 4} stroke="var(--color-line)" strokeDasharray="3 6" />
        ))}
        {ordered.map((p) => {
          const c = pos.get(p.id);
          if (!c) return null;
          const r = p.active ? 14 : 10;
          return (
            <g key={p.id} onClick={() => onPinClick?.(p.id)} style={{ cursor: onPinClick ? 'pointer' : 'default' }}>
              <title>{p.title}</title>
              {p.star ? (
                <rect x={c.x - r} y={c.y - r} width={r * 2} height={r * 2} rx="4" fill={p.active ? (p.color ?? 'var(--color-clay)') : '#fff'} stroke="var(--color-ink)" strokeWidth="2" />
              ) : (
                <circle cx={c.x} cy={c.y} r={r} fill={p.active ? (p.color ?? 'var(--color-clay)') : '#fff'} stroke="var(--color-ink)" strokeWidth="2" />
              )}
              <text x={c.x} y={c.y + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--color-ink)">{p.label}</text>
            </g>
          );
        })}
      </svg>
      <span className="absolute bottom-3 left-3 rounded-md bg-white px-2 py-1 text-xs text-ink-2">★ best sights · street map coming soon</span>
    </div>
  );
}
