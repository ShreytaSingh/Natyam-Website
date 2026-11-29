import { useId } from 'react';
import { KolamHalo } from './Motifs';
import './Mandala.css';

interface Props {
  bols: string[];
  /** index of the currently sounding syllable, -1 when idle */
  active: number;
  /** increments on every event so the pulse animation restarts */
  tick: number;
  /** 0..1 overall progress shown on the outer ring */
  progress?: number;
  centerTop?: string;
  centerMain?: string;
  centerSub?: string;
  playing?: boolean;
  theme?: 'night' | 'day';
  /** number of syllables per tala beat (kalam subdivision) */
  perBeat?: number;
  className?: string;
  onClick?: () => void;
  label?: string;
}

const C = 200;

function petalPath(n: number, ri: number, ro: number) {
  const bw = ri * Math.tan(Math.PI / n) * 0.98;
  const mid = ri + (ro - ri) * 0.42;
  const near = ro - (ro - ri) * 0.16;
  const bulge = bw * (n > 8 ? 1.75 : 1.7);
  return [
    `M ${-bw} ${-ri}`,
    `C ${-bulge} ${-mid}, ${-bw * 0.55} ${-near}, 0 ${-ro}`,
    `C ${bw * 0.55} ${-near}, ${bulge} ${-mid}, ${bw} ${-ri}`,
    `Q 0 ${-(ri - 7)} ${-bw} ${-ri} Z`,
  ].join(' ');
}

export default function Mandala({
  bols,
  active,
  tick,
  progress = 0,
  centerTop,
  centerMain,
  centerSub,
  playing,
  theme = 'night',
  perBeat = 1,
  className = '',
  onClick,
  label,
}: Props) {
  const gid = useId().replace(/:/g, '');
  const n = Math.max(bols.length, 1);
  const ri = 72;
  const ro = n > 8 ? 156 : 152;
  const path = petalPath(n, ri, ro);
  const labelR = n > 8 ? 128 : 122;
  const circ = 2 * Math.PI * 182;
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      className={`mandala mandala-${theme} ${playing ? 'is-playing' : ''} ${className}`}
      onClick={onClick}
      aria-label={label}
      type={onClick ? 'button' : undefined}
    >
      <KolamHalo className="mandala-halo" />
      <svg viewBox="0 0 400 400" className="mandala-svg" role="img" aria-label={label ?? 'Beat mandala'}>
        <defs>
          <radialGradient id={`g-${gid}`} cx="50%" cy="100%" r="100%">
            <stop offset="0%" stopColor="#fff1c2" />
            <stop offset="45%" stopColor="#e8c45a" />
            <stop offset="100%" stopColor="#b07f12" />
          </radialGradient>
          <filter id={`glow-${gid}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="7" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* progress ring */}
        <circle cx={C} cy={C} r="182" className="m-track" />
        <circle
          cx={C}
          cy={C}
          r="182"
          className="m-progress"
          strokeDasharray={`${circ * Math.min(1, Math.max(0, progress))} ${circ}`}
          transform={`rotate(-90 ${C} ${C})`}
        />

        {bols.map((bol, i) => {
          const angle = (360 / n) * i;
          const rad = (angle * Math.PI) / 180;
          const lx = C + Math.sin(rad) * labelR;
          const ly = C - Math.cos(rad) * labelR;
          const state = active < 0 ? 'idle' : i === active ? 'on' : i < active ? 'past' : 'future';
          const beatStart = i % perBeat === 0;
          const rest = bol === '–' || bol === '-';
          return (
            <g key={i} className={`m-petal m-${state} ${i === 0 ? 'm-sam' : ''} ${beatStart ? 'm-beat' : ''}`}>
              <path
                d={path}
                transform={`translate(${C} ${C}) rotate(${angle})`}
                style={state === 'on' ? { fill: `url(#g-${gid})`, filter: `url(#glow-${gid})` } : undefined}
              />
              <text x={lx} y={ly} className={`m-bol ${rest ? 'm-rest' : ''}`} fontSize={n > 8 ? 13 : 17}>
                {rest ? '·' : bol}
              </text>
              {i === 0 && (
                <circle cx={C + Math.sin(rad) * 166} cy={C - Math.cos(rad) * 166} r="4" className="m-sam-dot" />
              )}
            </g>
          );
        })}

        <circle cx={C} cy={C} r="64" className="m-core" />
        <circle cx={C} cy={C} r="56" className="m-core-ring" />
      </svg>
      <div className="mandala-center" aria-live="off">
        {centerTop && <span className="mc-top">{centerTop}</span>}
        <span key={tick} className={`mc-main ${active >= 0 ? 'pulse' : ''}`}>
          {centerMain ?? ''}
        </span>
        {centerSub && <span className="mc-sub">{centerSub}</span>}
      </div>
    </Tag>
  );
}
