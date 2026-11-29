import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { IconCheck, IconClose, IconMinus, IconPlus } from './Icons';
import type { Level } from '../lib/store';
import { ToastCtx, type ToastTone } from '../lib/toast';
import { TEMPO_MAX, TEMPO_MIN, clampTempo, tempoPresets } from '../lib/tempo';
import './ui.css';

/* --------------------------------- Toast --------------------------------- */

interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.tone}`}>
            {t.tone === 'ok' && <IconCheck />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}


/* --------------------------------- Modal --------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
  side,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'modal-wide' : ''} ${side ? 'modal-side' : ''}`}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
    >
      {open && (
        <div className="modal-body">
          <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">
            <IconClose />
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}

/* -------------------------------- Stepper -------------------------------- */

export function Stepper({
  value,
  onChange,
  min,
  max,
  label,
  suffix,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  label: string;
  suffix?: string;
}) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Decrease ${label}`}>
        <IconMinus width={16} height={16} />
      </button>
      <output aria-live="polite">
        {value}
        {suffix}
      </output>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Increase ${label}`}>
        <IconPlus width={16} height={16} />
      </button>
    </div>
  );
}

/* ----------------------------- Tempo control ----------------------------- */


export function TempoControl({ bpm, onChange, dark }: { bpm: number; onChange: (v: number) => void; dark?: boolean }) {
  const taps = useRef<number[]>([]);
  const [tapped, setTapped] = useState(false);
  const pct = ((bpm - TEMPO_MIN) / (TEMPO_MAX - TEMPO_MIN)) * 100;
  const tap = () => {
    const now = performance.now();
    taps.current = [...taps.current.filter((t) => now - t < 2500), now].slice(-6);
    if (taps.current.length >= 2) {
      const gaps = taps.current.slice(1).map((t, i) => t - taps.current[i]);
      const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      onChange(clampTempo(60000 / avg));
    }
    setTapped(true);
    setTimeout(() => setTapped(false), 120);
  };
  return (
    <div className={`tempo ${dark ? 'tempo-dark' : ''}`}>
      <div className="tempo-read">
        <button type="button" className="tempo-nudge" onClick={() => onChange(clampTempo(bpm - 1))} disabled={bpm <= TEMPO_MIN} aria-label="Slower by 1 BPM">
          <IconMinus />
        </button>
        <div className="tempo-num" aria-live="polite">
          <strong>{bpm}</strong>
          <span>BPM</span>
        </div>
        <button type="button" className="tempo-nudge" onClick={() => onChange(clampTempo(bpm + 1))} disabled={bpm >= TEMPO_MAX} aria-label="Faster by 1 BPM">
          <IconPlus />
        </button>
      </div>
      <input
        type="range"
        className="range"
        min={TEMPO_MIN}
        max={TEMPO_MAX}
        value={bpm}
        style={{ ['--pct' as string]: `${pct}%` }}
        onChange={(e) => onChange(clampTempo(Number(e.target.value)))}
        aria-label="Tempo in beats per minute"
      />
      <div className="tempo-scale" aria-hidden>
        <span>60</span>
        <span>90</span>
        <span>120</span>
      </div>
      <div className="tempo-presets">
        {tempoPresets.map((p) => (
          <button type="button" key={p.bpm} aria-pressed={bpm === p.bpm} onClick={() => onChange(p.bpm)}>
            <strong>{p.name}</strong>
            <span>{p.bpm}</span>
          </button>
        ))}
        <button type="button" className={`tempo-tap ${tapped ? 'is-tapped' : ''}`} onClick={tap} title="Tap at least twice to set the tempo">
          <strong>Tap</strong>
          <span>tempo</span>
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ Level badge ------------------------------ */

export function LevelBadge({ level }: { level: Level }) {
  return <span className={`level lvl-${level}`}>{level}</span>;
}

/* ------------------------------ Petal shower ----------------------------- */

const PETAL_COLORS = ['#e8a317', '#f2c94c', '#d9480f', '#c2185b', '#fff1c2', '#e8c45a'];

export function PetalShower({ count = 46, contained }: { count?: number; contained?: boolean }) {
  const [petals] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.6,
      dur: 3.2 + Math.random() * 2.6,
      size: 10 + Math.random() * 14,
      rot: Math.random() * 360,
      drift: (Math.random() - 0.5) * 160,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
    })),
  );
  return (
    <div className={`petals ${contained ? 'contained' : ''}`} aria-hidden>
      {petals.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.62,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            ['--rot' as string]: `${p.rot}deg`,
            ['--drift' as string]: `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------ Confirm hook ----------------------------- */

export function ConfirmButton({
  onConfirm,
  children,
  confirmLabel = 'Confirm',
  className = 'btn btn-ghost btn-sm',
  title,
}: {
  onConfirm: () => void;
  children: ReactNode;
  confirmLabel?: string;
  className?: string;
  title?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      className={`${className} ${armed ? 'is-armed' : ''}`}
      title={title}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}
