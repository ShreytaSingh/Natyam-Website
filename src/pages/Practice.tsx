import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Mandala from '../components/Mandala';
import { IconCheck, IconPause, IconPlay, IconReset, IconSave, IconStop } from '../components/Icons';
import { LevelBadge, Modal, PetalShower, Stepper, TempoControl } from '../components/ui';
import { SoundControls } from '../components/SoundControls';
import { RecordedAudioPlayer } from '../components/RecordedAudioPlayer';
import { useSoundPrefs } from '../lib/sound';
import { engine, KALAM_SUBDIVISION, patternSource } from '../lib/audio';
import { logSession, useCurrentUser, type Kalam, type Level } from '../lib/store';
import { clampTempo, kalamInfo } from '../lib/tempo';
import { estimateSeconds, formatClock, formatDuration } from '../lib/stats';
import { useToast } from '../lib/toast';
import { adavuById, adavus, adiTalaKriya, familyById, levelInfo, levels } from '../data/adavus';
import './Practice.css';

type Status = 'idle' | 'countin' | 'playing' | 'paused' | 'done';
const REP_PRESETS = [4, 8, 12, 16, 20];

interface Summary {
  title: string;
  reps: number;
  target: number;
  bpm: number;
  kalam: Kalam;
  seconds: number;
  completed: boolean;
}

export default function Practice() {
  const user = useCurrentUser();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const initial = adavuById(params.get('adavu'));
  const [mode, setMode] = useState<Level>(initial?.level ?? user?.level ?? 'Beginner');
  const [adavuId, setAdavuId] = useState(initial?.id ?? adavus.find((a) => a.level === mode)!.id);
  const adavu = adavuById(adavuId)!;
  const family = familyById(adavu.familyId);
  const [bpm, setBpm] = useState(() => clampTempo(Number(params.get('bpm')) || levelInfo[initial?.level ?? mode].defaultBpm));
  const [kalam, setKalam] = useState<Kalam>(() => {
    const k = Number(params.get('kalam'));
    return k === 2 || k === 3 ? k : 1;
  });
  const [target, setTarget] = useState(() => {
    const r = Number(params.get('reps'));
    return r >= 1 && r <= 50 ? r : levelInfo[initial?.level ?? mode].defaultReps;
  });
  const [prefs, setPrefs] = useSoundPrefs();

  const [status, setStatus] = useState<Status>('idle');
  const [pos, setPos] = useState({ rep: 0, idx: -1, countIn: 0 });
  const [tick, setTick] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [summary, setSummary] = useState<Summary | null>(null);

  const activeMs = useRef(0);
  const resumedAt = useRef<number | null>(null);
  const completedReps = useRef(0);
  const statusRef = useRef<Status>('idle');
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const sub = KALAM_SUBDIVISION[kalam];
  const running = status === 'playing' || status === 'countin' || status === 'paused';
  const modeAdavus = useMemo(() => adavus.filter((a) => a.level === mode), [mode]);

  // keep URL shareable
  useEffect(() => {
    setParams({ adavu: adavuId, bpm: String(bpm), reps: String(target), kalam: String(kalam) }, { replace: true });
  }, [adavuId, bpm, target, kalam, setParams]);

  // live tempo
  useEffect(() => {
    engine.bpm = bpm;
  }, [bpm]);

  // clean up on leave
  useEffect(() => () => engine.stop(), []);

  // timer
  useEffect(() => {
    if (status !== 'playing' && status !== 'countin') return;
    const t = setInterval(() => {
      const live = resumedAt.current ? performance.now() - resumedAt.current : 0;
      setElapsed((activeMs.current + live) / 1000);
    }, 250);
    return () => clearInterval(t);
  }, [status]);

  const freezeTime = () => {
    if (resumedAt.current) activeMs.current += performance.now() - resumedAt.current;
    resumedAt.current = null;
    return activeMs.current / 1000;
  };

  const finish = useCallback(
    (completed: boolean) => {
      const seconds = freezeTime();
      const reps = completed ? target : completedReps.current;
      engine.stop();
      setStatus('done');
      setPos({ rep: 0, idx: -1, countIn: 0 });
      if (reps > 0 || completed) {
        logSession({
          kind: 'adavu',
          refId: adavu.id,
          title: adavu.name,
          level: adavu.level,
          bpm,
          kalam,
          reps,
          targetReps: target,
          durationSec: Math.max(1, Math.round(seconds)),
          completed,
        });
      }
      if (completed) engine.chime();
      setSummary({ title: adavu.name, reps, target, bpm, kalam, seconds, completed });
    },
    [adavu, bpm, kalam, target],
  );

  const start = () => {
    activeMs.current = 0;
    completedReps.current = 0;
    resumedAt.current = performance.now();
    setElapsed(0);
    setSummary(null);
    engine.bpm = bpm;
    engine.kalam = kalam;
    setStatus(prefs.countIn ? 'countin' : 'playing');
    engine.start(
      patternSource(adavu.bols, target, kalam, (rep, idx) => ({ rep, idx }), prefs.countIn ? 4 : 0),
      (ev) => {
        const m = ev.meta as { rep?: number; idx?: number; countIn?: number };
        if (m.countIn !== undefined) {
          if (ev.accent) {
            setPos({ rep: 0, idx: -1, countIn: m.countIn });
            setTick((t) => t + 1);
          }
          return;
        }
        if (statusRef.current === 'countin') setStatus('playing');
        completedReps.current = m.rep!;
        setPos({ rep: m.rep!, idx: m.idx!, countIn: 0 });
        setTick((t) => t + 1);
      },
      () => finish(true),
    );
  };

  const pause = () => {
    engine.pause();
    freezeTime();
    setStatus('paused');
  };
  const resume = () => {
    resumedAt.current = performance.now();
    engine.resume();
    setStatus(pos.idx < 0 && pos.countIn ? 'countin' : 'playing');
  };
  const reset = () => {
    engine.stop();
    activeMs.current = 0;
    resumedAt.current = null;
    setElapsed(0);
    setStatus('idle');
    setPos({ rep: 0, idx: -1, countIn: 0 });
  };
  const endAndSave = () => {
    // a repetition counts once its last syllable has sounded
    const atEnd = pos.idx === adavu.bols.length - 1;
    completedReps.current = pos.rep + (atEnd ? 1 : 0);
    if (completedReps.current === 0) {
      reset();
      toast('Nothing saved. Finish at least one round to log a session.', 'info');
      return;
    }
    finish(false);
  };

  const toggle = () => {
    if (status === 'idle' || status === 'done') start();
    else if (status === 'paused') resume();
    else pause();
  };

  // keyboard shortcuts
  const toggleRef = useRef(toggle);
  useEffect(() => {
    toggleRef.current = toggle;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (e.target as HTMLElement).isContentEditable) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggleRef.current();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setBpm((b) => clampTempo(b + 1));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setBpm((b) => clampTempo(b - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const chooseMode = (l: Level) => {
    if (running) return;
    setMode(l);
    const first = adavus.find((a) => a.level === l)!;
    setAdavuId(first.id);
    setBpm(levelInfo[l].defaultBpm);
    setTarget(levelInfo[l].defaultReps);
  };

  const chooseAdavu = (id: string) => {
    if (running) return;
    setAdavuId(id);
    setStatus('idle');
  };

  const totalEvents = adavu.bols.length * target;
  const doneEvents = pos.idx < 0 ? 0 : pos.rep * adavu.bols.length + pos.idx + 1;
  const progress = status === 'idle' ? 0 : doneEvents / totalEvents;
  const est = estimateSeconds(totalEvents, bpm, kalam);
  const beatInCycle = pos.idx >= 0 ? Math.floor(pos.idx / sub) % 8 : -1;
  const stepIdx = pos.idx >= 0 ? Math.min(adavu.steps.length - 1, Math.floor((pos.idx / adavu.bols.length) * adavu.steps.length)) : -1;
  const [tr, trMax] = levelInfo[mode].tempo;

  let centerMain = adavu.bols[0];
  let centerTop = `${target} rounds`;
  let centerSub = `${bpm} BPM`;
  if (status === 'countin' || (status === 'paused' && pos.idx < 0 && pos.countIn)) {
    centerTop = 'Get ready';
    centerMain = String(pos.countIn || '');
    centerSub = 'Count in';
  } else if (pos.idx >= 0) {
    centerMain = adavu.bols[pos.idx] === '-' ? '·' : adavu.bols[pos.idx];
    centerTop = `Round ${pos.rep + 1} of ${target}`;
    centerSub = beatInCycle >= 0 ? `${beatInCycle + 1}: ${adiTalaKriya[beatInCycle]}` : '';
  }

  return (
    <div className="practice">
      <div className="practice-grid">
        {/* ------------------------------ controls ------------------------------ */}
        <section className="pr-panel pr-controls" aria-label="Practice settings">
          <div className="pr-block">
            <h2 className="pr-label">Mode</h2>
            <div className="mode-seg" role="group" aria-label="Mode">
              {levels.map((l) => (
                <button key={l} aria-pressed={mode === l} className={`lvl-${l}`} onClick={() => chooseMode(l)} disabled={running && mode !== l}>
                  {l}
                </button>
              ))}
            </div>
            <p className="pr-hint">{levelInfo[mode].blurb}</p>
          </div>

          <div className="pr-block">
            <h2 className="pr-label">Adavu</h2>
            <ul className="adavu-pick" role="listbox" aria-label="Choose an adavu">
              {modeAdavus.map((a) => (
                <li key={a.id}>
                  <button
                    role="option"
                    aria-selected={a.id === adavuId}
                    onClick={() => chooseAdavu(a.id)}
                    disabled={running && a.id !== adavuId}
                  >
                    <span className="ap-name">
                      {a.name}
                      {a.audioUrl && <span className="ap-audio" title="Includes recorded audio">Audio</span>}
                    </span>
                    <span className="ap-bols">{a.bols.slice(0, 8).join(' ')}{a.bols.length > 8 ? ' …' : ''}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="pr-block">
            <h2 className="pr-label">
              Tempo <small>Recommended for {mode.toLowerCase()}: {tr}-{trMax}</small>
            </h2>
            <TempoControl bpm={bpm} onChange={setBpm} dark />
          </div>

          <div className="pr-block">
            <h2 className="pr-label">Speed (kalam)</h2>
            <div className="kalam-seg" role="group" aria-label="Speed">
              {kalamInfo.map((k) => (
                <button key={k.k} aria-pressed={kalam === k.k} onClick={() => !running && setKalam(k.k)} disabled={running && kalam !== k.k} title={k.note}>
                  <strong>{k.short}</strong>
                  <span>{k.note}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pr-block">
            <h2 className="pr-label">Repetitions</h2>
            <div className="reps-row">
              {REP_PRESETS.map((r) => (
                <button key={r} className="rep-chip" aria-pressed={target === r} onClick={() => !running && setTarget(r)} disabled={running && target !== r}>
                  {r}
                </button>
              ))}
              <Stepper value={target} onChange={(v) => !running && setTarget(v)} min={1} max={50} label="repetitions" />
            </div>
            <p className="pr-hint">
              About {formatDuration(est)} at this tempo. {running && 'Stop the session to change the adavu, speed or repetitions.'}
            </p>
          </div>

          <div className="pr-block">
            <h2 className="pr-label">Sound</h2>
            <SoundControls prefs={prefs} set={setPrefs} />
          </div>
        </section>

        {/* ------------------------------- stage -------------------------------- */}
        <section className="pr-stage" aria-label="Practice stage">
          <header className="stage-head">
            <div>
              <p className="stage-family">
                <span className="tamil">{family.tamil}</span> {family.meaning}
              </p>
              <h1>{adavu.name}</h1>
            </div>
            <LevelBadge level={adavu.level} />
          </header>

          <Mandala
            bols={adavu.bols}
            active={pos.idx}
            tick={tick}
            progress={progress}
            playing={status === 'playing'}
            perBeat={sub}
            centerTop={centerTop}
            centerMain={centerMain}
            centerSub={centerSub}
            className="stage-mandala"
          />

          <div className="rep-dots" aria-label={`Round ${pos.rep + 1} of ${target}`}>
            {Array.from({ length: target }, (_, i) => (
              <i key={i} className={status !== 'idle' && status !== 'done' && (i < pos.rep ? 'done' : i === pos.rep && pos.idx >= 0 ? 'now' : '') || ''} />
            ))}
          </div>

          <div className="transport">
            <button className="tp-side" onClick={reset} disabled={status === 'idle'} aria-label="Reset">
              <IconReset />
              <span>Reset</span>
            </button>
            <button className={`tp-main ${status === 'playing' || status === 'countin' ? 'is-on' : ''}`} onClick={toggle} aria-label={status === 'playing' || status === 'countin' ? 'Pause' : 'Start'}>
              {status === 'playing' || status === 'countin' ? <IconPause /> : <IconPlay />}
            </button>
            <button className="tp-side" onClick={endAndSave} disabled={!running} aria-label="End and save">
              <IconStop />
              <span>End</span>
            </button>
          </div>
          <p className="stage-meta">
            <span>
              <strong>{formatClock(elapsed)}</strong> elapsed
            </span>
            <span>
              <strong>{status === 'idle' ? 0 : pos.idx >= 0 ? pos.rep : 0}</strong> of {target} rounds done
            </span>
            <span className="kbd-hint">
              <kbd>Space</kbd> start/pause <kbd>↑</kbd>
              <kbd>↓</kbd> tempo
            </span>
          </p>
        </section>

        {/* ------------------------------- guide -------------------------------- */}
        <aside className="pr-panel pr-guide" aria-label="How to dance it">
          {adavu.audioUrl && (
            <div className="guide-recording">
              <h2 className="pr-label">Recorded audio</h2>
              <RecordedAudioPlayer
                src={adavu.audioUrl}
                label={adavu.audioLabel}
                dark
                onPlay={() => {
                  if (status === 'playing' || status === 'countin') {
                    pause();
                  }
                }}
              />
            </div>
          )}
          <h2 className="pr-label">Solkattu</h2>
          <ol className={`bol-line ${adavu.bols.length > 8 ? 'long' : ''}`}>
            {adavu.bols.map((b, i) => (
              <li key={i} className={i === pos.idx ? 'on' : i < pos.idx ? 'past' : ''}>
                {b}
              </li>
            ))}
          </ol>
          <h2 className="pr-label">Steps</h2>
          <ol className="cue-list">
            {adavu.steps.map((s, i) => (
              <li key={i} className={i === stepIdx ? 'on' : ''}>
                {s}
              </li>
            ))}
          </ol>
          <dl className="guide-facts">
            <div>
              <dt>Stance</dt>
              <dd>{family.stance}</dd>
            </div>
            <div>
              <dt>Hands</dt>
              <dd>{family.hands}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>{adavu.focus}</dd>
            </div>
          </dl>
          <p className="guide-note">Bols differ between banis. If your teacher counts it differently, follow your teacher.</p>
          <Link to={`/combination?add=${adavu.id}`} className="btn btn-ghost btn-sm guide-add">
            Add to a combination
          </Link>
        </aside>
      </div>


      <Modal open={!!summary} onClose={() => setSummary(null)} title="Session summary">
        {summary && (
          <div className="summary">
            {summary.completed && <PetalShower contained count={30} />}
            <div className={`summary-seal ${summary.completed ? 'ok' : ''}`}>
              <IconCheck />
            </div>
            <h2>{summary.completed ? 'Session complete' : 'Session saved'}</h2>
            <p className="summary-sub">
              {summary.reps > 0 ? 'Added to your practice log.' : 'This session was too short to log.'}
            </p>
            <dl className="summary-grid">
              <div>
                <dt>Adavu</dt>
                <dd>{summary.title}</dd>
              </div>
              <div>
                <dt>Rounds</dt>
                <dd>
                  {summary.reps} / {summary.target}
                </dd>
              </div>
              <div>
                <dt>Tempo</dt>
                <dd>
                  {summary.bpm} BPM, {kalamInfo[summary.kalam - 1].short} speed
                </dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{formatDuration(summary.seconds)}</dd>
              </div>
            </dl>
            <div className="summary-actions">
              <button
                className="btn"
                onClick={() => {
                  setSummary(null);
                  start();
                }}
              >
                <IconReset /> Practise again
              </button>
              {summary.completed && bpm < 120 && (
                <button
                  className="btn btn-ghost"
                  onClick={() => {
                    setBpm((b) => clampTempo(b + 8));
                    setSummary(null);
                    setStatus('idle');
                  }}
                >
                  Try it 8 BPM faster
                </button>
              )}
              <Link to="/profile" className="btn btn-quiet">
                <IconSave /> View history
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
