import type { CSSProperties } from 'react';

/** The Natyam lotus mark. */
export function LotusMark({ size = 34, className, style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M32 10c6.5 7.5 6.5 18 0 27.5C25.5 28 25.5 17.5 32 10z" />
        <path d="M32 37.5c-2.6-8.6-9-15-19-16 1.2 9.6 8.4 16 19 16z" />
        <path d="M32 37.5c2.6-8.6 9-15 19-16-1.2 9.6-8.4 16-19 16z" />
        <path d="M32 37.5c-5-3.4-11.5-4.2-20-1.6 4.6 5.6 12.4 5.8 20 1.6zM32 37.5c5-3.4 11.5-4.2 20-1.6-4.6 5.6-12.4 5.8-20 1.6z" opacity=".55" />
        <path d="M14 46h36M21 52.5h22" />
      </g>
    </svg>
  );
}

/** A row of kolam pulli (dots) joined by a looping line — used as a divider. */
export function KolamRule({ width = 160, className }: { width?: number; className?: string }) {
  const n = Math.max(3, Math.round(width / 20));
  const step = width / n;
  let d = `M ${step / 2} 10`;
  for (let i = 0; i < n - 1; i++) {
    const x = step / 2 + i * step;
    d += ` C ${x + step * 0.25} ${i % 2 ? 22 : -2}, ${x + step * 0.75} ${i % 2 ? 22 : -2}, ${x + step} 10`;
  }
  return (
    <svg width={width} height="20" viewBox={`0 0 ${width} 20`} className={className} aria-hidden>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={step / 2 + i * step} cy="10" r="2" fill="currentColor" />
      ))}
    </svg>
  );
}

/** Concentric kolam ring used behind the beat mandala and the landing hero. */
export function KolamHalo({ className }: { className?: string }) {
  const dots = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    return [200 + Math.cos(a) * 192, 200 + Math.sin(a) * 192] as const;
  });
  const loops = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const a2 = ((i + 1) / 24) * Math.PI * 2;
    const am = (a + a2) / 2;
    const p = (r: number, t: number) => `${200 + Math.cos(t) * r} ${200 + Math.sin(t) * r}`;
    return `M ${p(176, a)} Q ${p(198, am)} ${p(176, a2)}`;
  });
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <circle cx="200" cy="200" r="198" opacity=".35" />
        <circle cx="200" cy="200" r="176" opacity=".25" strokeDasharray="2 6" />
        {loops.map((d, i) => (
          <path key={i} d={d} opacity=".45" />
        ))}
      </g>
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 2.4 : 1.3} fill="currentColor" opacity={i % 4 === 0 ? 0.8 : 0.45} />
      ))}
    </svg>
  );
}
