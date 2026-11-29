import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Mandala from './Mandala';
import { IconCheck, IconClose, IconMinus, IconPause, IconPlay, IconPlus, IconReset, IconStop } from './Icons';
import { PetalShower } from './ui';
import { SoundControls } from './SoundControls';
import { useSoundPrefs } from '../lib/sound';
import { engine, KALAM_SUBDIVISION, type RhythmEvent } from '../lib/audio';
import { logSession, type ComboStep, type Kalam, type Level } from '../lib/store';
import { clampTempo, kalamInfo } from '../lib/tempo';
import { formatClock, formatDuration } from '../lib/stats';
import { adavuById, adiTalaKriya, levels } from '../data/adavus';
import { useToast } from '../lib/toast';
import './ComboPlayer.css';

export interface PlayableCombo {
  id?: string;
  name: string;
  bpm: number;
  kalam: Kalam;
  loops: number;
  steps: ComboStep[];
}

interface Pos {
  loop: number;
  step: number;
  rep: number;
  idx: number;
  countIn: number;
}
const IDLE: Pos = { loop: 0, step: 0, rep: 0, idx: -1, countIn: 0 };
type Status = 'idle' | 'countin' | 'playing' | 'paused' | 'done';

export default function ComboPlayer({ combo, onClose }: { combo: PlayableCombo; onClose: () => void }) {
  const toast = useToast();
  const steps = useMemo(() => combo.steps.map((s) => ({ ...s, adavu: adavuById(s.adavuId)! })).filter((s) => s.adavu), [combo.steps]);
  const [bpm, setBpm] = useState(combo.bpm);
  const [prefs, setPrefs] = useSoundPrefs();
  const [status, setStatus] = useState<Status>('idle');
  const [pos, setPos] = useState<Pos>(IDLE);
  const [tick, setTick] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<{ completed: boolean; loops: number; seconds: number } | null>(null);
  const activeMs = useRef(0);
  const resumedAt = useRef<number | null>(null);
  const posRef = useRef<Pos>(IDLE);
  const statusRef = useRef<Status>('idle');
  useEffect(() => {
    statusRef.current = status;
  }, [status]);
  const sub = KALAM_SUBDIVISION[combo.kalam];

  const perLoop = steps.reduce((a, s) => a + s.adavu.bols.length * s.reps, 0);
  const total = perLoop * combo.loops;
  const level: Level = levels[Math.max(0, ...steps.map((s) => levels.indexOf(s.adavu.level)))];

  useEffect(() => {
    engine.bpm = bpm;
  }, [bpm]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      engine.stop();
    };
  }, []);

  useEffect(() => {
    if (status !== 'playing' && status !== 'countin') return;
    const t = setInterval(() => {
      const live = resumedAt.current ? performance.now() - resumedAt.current : 0;
      setElapsed((activeMs.current + live) / 1000);
    }, 250);
    return () => clearInterval(t);
  }, [status]);

  const freeze = () => {
    if (resumedAt.current) activeMs.current += performance.now() - resumedAt.current;
    resumedAt.current = null;
    return activeMs.current / 1000;
  };

  const finish = useCallback(
    (completed: boolean) => {
      const seconds = freeze();
      engine.stop();
      const p = posRef.current;
      const loopsDone = completed ? combo.loops : p.loop;
      setStatus('done');
      setPos(IDLE);
      if (completed || seconds >= 15) {
        logSession({
          kind: 'combination',
          refId: combo.id ?? 'draft',
          title: combo.name.trim() || 'Untitled combination',
          level,
          bpm,
          kalam: combo.kalam,
          reps: loopsDone,
          targetReps: combo.loops,
          durationSec: Math.max(1, Math.round(seconds)),
          completed,
        });
      } else {
        toast('Sessions shorter than 15 seconds are not logged.', 'info');
      }
      if (completed) engine.chime();
      setResult({ completed, loops: loopsDone, seconds });
    },
    [bpm, combo, level, toast],
  );

  const source = useCallback(() => {
    const lead = (prefs.countIn ? 4 : 0) * sub;
    let c = -lead;
    let loop = 0;
    let step = 0;
    let rep = 0;
    let idx = 0;
    return (): RhythmEvent<Pos> | null => {
      if (c < 0) {
        const n = lead + c;
        c++;
        const beat = Math.floor(n / sub) + 1;
        return {
          bol: String(beat),
          accent: n % sub === 0 ? 1 : 0,
          sound: n % sub === 0 ? (n === 0 ? 'clickHi' : 'click') : 'rest',
          meta: { loop: 0, step: 0, rep: 0, idx: -1, countIn: n % sub === 0 ? beat : -1 },
        };
      }
      if (loop >= combo.loops || steps.length === 0) return null;
      const s = steps[step];
      const ev: RhythmEvent<Pos> = {
        bol: s.adavu.bols[idx],
        accent: idx === 0 ? 2 : idx % sub === 0 ? 1 : 0,
        meta: { loop, step, rep, idx, countIn: 0 },
      };
      idx++;
      if (idx >= s.adavu.bols.length) {
        idx = 0;
        rep++;
        if (rep >= s.reps) {
          rep = 0;
          step++;
          if (step >= steps.length) {
            step = 0;
            loop++;
          }
        }
      }
      return ev;
    };
  }, [combo.loops, prefs.countIn, steps, sub]);

  const start = () => {
    if (!steps.length) return;
    activeMs.current = 0;
    resumedAt.current = performance.now();
    setElapsed(0);
    setResult(null);
    engine.bpm = bpm;
    engine.kalam = combo.kalam;
    setStatus(prefs.countIn ? 'countin' : 'playing');
    engine.start(
      source(),
      (ev) => {
        const m = ev.meta as Pos;
        if (m.idx < 0) {
          if (m.countIn > 0) {
            setPos({ ...IDLE, countIn: m.countIn });
            setTick((t) => t + 1);
          }
          return;
        }
        if (statusRef.current === 'countin') setStatus('playing');
        posRef.current = m;
        setPos(m);
        setTick((t) => t + 1);
      },
      () => finish(true),
    );
  };
  const pause = () => {
    engine.pause();
    freeze();
    setStatus('paused');
  };
  const resume = () => {
    resumedAt.current = performance.now();
    engine.resume();
    setStatus(pos.idx < 0 ? 'countin' : 'playing');
  };
  const restart = () => {
    engine.stop();
    posRef.current = IDLE;
    setPos(IDLE);
    setStatus('idle');
    setElapsed(0);
    activeMs.current = 0;
  };
  const toggle = () => {
    if (status === 'idle' || status === 'done') start();
    else if (status === 'paused') resume();
    else pause();
  };
  const toggleRef = useRef(toggle);
  useEffect(() => {
    toggleRef.current = toggle;
  });
  const close = () => {
    engine.stop();
    onClose();
  };
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggleRef.current();
      } else if (e.key === 'Escape') closeRef.current();
      else if (e.key === 'ArrowUp') setBpm((b) => clampTempo(b + 1));
      else if (e.key === 'ArrowDown') setBpm((b) => clampTempo(b - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const cur = steps[pos.step];
  const next = (() => {
    if (pos.idx < 0) return steps[0];
    if (pos.step + 1 < steps.length) return steps[pos.step + 1];
    return pos.loop + 1 < combo.loops ? steps[0] : null;
  })();
  const doneInLoop = steps.slice(0, pos.step).reduce((a, s) => a + s.adavu.bols.length * s.reps, 0) + (cur ? pos.rep * cur.adavu.bols.length : 0) + pos.idx + 1;
  const doneEvents = pos.idx < 0 ? 0 : pos.loop * perLoop + doneInLoop;
  const stepProgress = cur && pos.idx >= 0 ? (pos.rep * cur.adavu.bols.length + pos.idx + 1) / (cur.adavu.bols.length * cur.reps) : 0;
  const beat = pos.idx >= 0 ? Math.floor(pos.idx / sub) % 8 : -1;
  const isCount = status === 'countin' || (status === 'paused' && pos.idx < 0);
  const showBols = (cur ?? steps[0])?.adavu.bols ?? [];

  return (
    <div className="player" role="dialog" aria-modal="true" aria-label={`Practising ${combo.name || 'combination'}`}>
      <header className="pl-top">
        <div>
          <p className="pl-kicker">Combination practice</p>
          <h1>{combo.name.trim() || 'Untitled combination'}</h1>
        </div>
        <button className="pl-close" onClick={close} aria-label="Close player">
          <IconClose />
        </button>
      </header>

      <ol className="pl-timeline" aria-label="Steps">
        {steps.map((s, i) => {
          const state = pos.idx < 0 ? '' : i < pos.step ? 'done' : i === pos.step ? 'now' : '';
          return (
            <li key={s.uid} className={state}>
              <span className="pl-tl-fill" style={{ width: state === 'done' ? '100%' : state === 'now' ? `${stepProgress * 100}%` : '0%' }} />
              <span className="pl-tl-n">{i + 1}</span>
              <span className="pl-tl-name">{s.adavu.name}</span>
              <span className="pl-tl-reps">×{s.reps}</span>
            </li>
          );
        })}
      </ol>

      <div className="pl-main">
        <div className="pl-counters">
          <div className="pl-counter">
            <span>Step</span>
            <strong>
              {pos.idx < 0 ? 1 : pos.step + 1}
              <small>/{steps.length}</small>
            </strong>
            <em>{(cur ?? steps[0])?.adavu.name}</em>
          </div>
          <div className="pl-counter">
            <span>Repetition</span>
            <strong>
              {pos.idx < 0 ? 1 : pos.rep + 1}
              <small>/{(cur ?? steps[0])?.reps}</small>
            </strong>
            <em>of this step</em>
          </div>
          <div className="pl-counter">
            <span>Loop</span>
            <strong>
              {pos.idx < 0 ? 1 : pos.loop + 1}
              <small>/{combo.loops}</small>
            </strong>
            <em>whole sequence</em>
          </div>
        </div>

        <Mandala
          bols={showBols}
          active={pos.idx}
          tick={tick}
          playing={status === 'playing'}
          perBeat={sub}
          progress={total ? doneEvents / total : 0}
          centerTop={isCount ? 'Get ready' : cur && pos.idx >= 0 ? cur.adavu.name : 'Press play'}
          centerMain={isCount ? String(pos.countIn || '') : pos.idx >= 0 && cur ? (cur.adavu.bols[pos.idx] === '–' ? '·' : cur.adavu.bols[pos.idx]) : (showBols[0] ?? '')}
          centerSub={beat >= 0 ? `${beat + 1} · ${adiTalaKriya[beat]}` : `${bpm} BPM`}
          className="pl-mandala"
        />

        <div className="pl-side">
          <div className="pl-next">
            <span>Up next</span>
            <strong>{next ? `${next.adavu.name} ×${next.reps}` : 'Final step'}</strong>
          </div>
          <div className="pl-tempo">
            <span>Tempo</span>
            <div>
              <button onClick={() => setBpm((b) => clampTempo(b - 2))} disabled={bpm <= 60} aria-label="Slower">
                <IconMinus />
              </button>
              <strong>{bpm}</strong>
              <button onClick={() => setBpm((b) => clampTempo(b + 2))} disabled={bpm >= 120} aria-label="Faster">
                <IconPlus />
              </button>
            </div>
            <small>BPM, {kalamInfo[combo.kalam - 1].name.toLowerCase()}</small>
          </div>
          <SoundControls prefs={prefs} set={setPrefs} />
        </div>
      </div>

      <footer className="pl-bottom">
        <div className="pl-progress" aria-hidden>
          <span style={{ width: `${total ? (doneEvents / total) * 100 : 0}%` }} />
        </div>
        <div className="transport">
          <button className="tp-side" onClick={restart} disabled={status === 'idle'}>
            <IconReset />
            <span>Restart</span>
          </button>
          <button className={`tp-main ${status === 'playing' || status === 'countin' ? 'is-on' : ''}`} onClick={toggle} aria-label={status === 'playing' || status === 'countin' ? 'Pause' : 'Play'}>
            {status === 'playing' || status === 'countin' ? <IconPause /> : <IconPlay />}
          </button>
          <button className="tp-side" onClick={() => finish(false)} disabled={status === 'idle' || status === 'done'}>
            <IconStop />
            <span>End</span>
          </button>
        </div>
        <p className="pl-meta">
          <strong>{formatClock(elapsed)}</strong> elapsed, {Math.round(doneEvents)} of {total} counts
        </p>
      </footer>

      {result && (
        <div className="pl-result" role="status">
          {result.completed && <PetalShower />}
          <div className="pl-result-card">
            <div className={`summary-seal ${result.completed ? 'ok' : ''}`}>
              <IconCheck />
            </div>
            <h2>{result.completed ? 'Combination complete' : 'Practice ended'}</h2>
            <p>
              {result.completed
                ? `All ${combo.loops} ${combo.loops === 1 ? 'loop' : 'loops'} of ${steps.length} steps in ${formatDuration(result.seconds)}. Logged to your history.`
                : `${result.loops} of ${combo.loops} loops in ${formatDuration(result.seconds)}.${result.seconds >= 15 ? ' Logged to your history.' : ''}`}
            </p>
            <div className="summary-actions">
              <button className="btn btn-gold" onClick={start}>
                <IconReset /> Practise again
              </button>
              <button className="btn btn-quiet pl-back" onClick={close}>
                Back to builder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
