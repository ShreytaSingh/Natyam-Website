/**
 * Natyam rhythm engine — a look-ahead Web Audio scheduler that synthesises
 * mridangam-like strokes for solkattu syllables, ghungroo bells on the first
 * count of each cycle, an optional tanpura drone, and UI chimes.
 * No audio assets are required.
 */

export type Sound = 'thom' | 'dheem' | 'nam' | 'ki' | 'rest' | 'click' | 'clickHi';

export interface RhythmEvent<M = unknown> {
  bol: string;
  /** 2 = first count of a cycle (sam), 1 = start of a tala beat, 0 = subdivision */
  accent: 0 | 1 | 2;
  sound?: Sound;
  meta: M;
}

export interface EngineSettings {
  volume: number; // 0..1
  drone: boolean;
  bells: boolean;
}

export const KALAM_SUBDIVISION: Record<1 | 2 | 3, number> = { 1: 1, 2: 2, 3: 4 };

export function soundForBol(bol: string): Sound {
  const b = bol.toLowerCase();
  if (b === '–' || b === '-' || b === '') return 'rest';
  if (['tai', 'thai', 'tha'].includes(b)) return 'thom';
  if (['tam', 'tom', 'tham', 'dhin', 'jha', 'dheem'].includes(b)) return 'dheem';
  if (['ta', 'tat', 'dhit', 'ki', 'ka', 'ri', 'dhi', 'ti'].includes(b)) return 'nam';
  return 'ki';
}

type Queued = { time: number; ev: RhythmEvent; fired: boolean };

class RhythmEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private run: GainNode | null = null;
  private droneBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;

  bpm = 80;
  kalam: 1 | 2 | 3 = 1;
  settings: EngineSettings = { volume: 0.8, drone: false, bells: true };

  private source: (() => RhythmEvent | null) | null = null;
  private onEvent: ((ev: RhythmEvent) => void) | null = null;
  private onEnd: (() => void) | null = null;
  private timer: number | null = null;
  private raf: number | null = null;
  private nextTime = 0;
  private droneTime = 0;
  private droneIdx = 0;
  private queue: Queued[] = [];
  private exhausted = false;
  private endTime = 0;
  private token = 0;
  private _paused = false;

  get paused() {
    return this._paused;
  }
  get running() {
    return this.source !== null;
  }

  private ensure(): AudioContext {
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 3;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.settings.volume;
      this.master.connect(comp).connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended' && !this._paused) void this.ctx.resume();
    return this.ctx;
  }

  setVolume(v: number) {
    this.settings.volume = v;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
  }

  setDrone(on: boolean) {
    this.settings.drone = on;
    if (!on && this.droneBus && this.ctx) {
      this.droneBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    } else if (on && this.droneBus && this.ctx) {
      this.droneBus.gain.setTargetAtTime(0.5, this.ctx.currentTime, 0.2);
      this.droneTime = Math.max(this.droneTime, this.ctx.currentTime + 0.05);
    }
  }

  setBells(on: boolean) {
    this.settings.bells = on;
  }

  /** Start a new rhythm. Any running rhythm is stopped. */
  start(source: () => RhythmEvent | null, onEvent: (ev: RhythmEvent) => void, onEnd?: () => void) {
    this.stop();
    const ctx = this.ensure();
    this._paused = false;
    if (ctx.state === 'suspended') void ctx.resume();
    this.token++;
    this.source = source;
    this.onEvent = onEvent;
    this.onEnd = onEnd ?? null;
    this.exhausted = false;
    this.queue = [];
    this.run = ctx.createGain();
    this.run.connect(this.master!);
    this.droneBus = ctx.createGain();
    this.droneBus.gain.value = this.settings.drone ? 0.5 : 0;
    this.droneBus.connect(this.run);
    this.nextTime = ctx.currentTime + 0.08;
    this.droneTime = ctx.currentTime + 0.05;
    this.droneIdx = 0;
    const tok = this.token;
    this.timer = window.setInterval(() => {
      this.schedule(tok);
      if (document.hidden) this.dispatch();
    }, 25);
    this.schedule(tok);
    const loop = () => {
      if (tok !== this.token) return;
      this.dispatch();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  pause() {
    if (!this.ctx || !this.source) return;
    this._paused = true;
    void this.ctx.suspend();
  }

  resume() {
    if (!this.ctx || !this.source) return;
    this._paused = false;
    void this.ctx.resume();
  }

  stop() {
    this.token++;
    if (this.timer !== null) clearInterval(this.timer);
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    this.timer = null;
    this.raf = null;
    this.source = null;
    this.queue = [];
    if (this.run && this.ctx) {
      const r = this.run;
      r.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
      setTimeout(() => r.disconnect(), 300);
    }
    this.run = null;
    this.droneBus = null;
    if (this.ctx && this._paused) {
      this._paused = false;
      void this.ctx.resume();
    }
  }

  private interval() {
    return 60 / (this.bpm * KALAM_SUBDIVISION[this.kalam]);
  }

  private schedule(tok: number) {
    const ctx = this.ctx;
    if (!ctx || tok !== this.token || !this.source) return;
    // Background tabs throttle timers to ~1 Hz, so look much further ahead when hidden.
    const horizon = ctx.currentTime + (document.hidden ? 1.6 : 0.12);
    while (!this.exhausted && this.nextTime < horizon) {
      const ev = this.source();
      if (!ev) {
        this.exhausted = true;
        this.endTime = this.nextTime;
        break;
      }
      this.play(ev, this.nextTime);
      this.queue.push({ time: this.nextTime, ev, fired: false });
      this.nextTime += this.interval();
    }
    // Drone plucks: Pa, Sa', Sa', Sa — roughly every 0.95 s
    if (this.settings.drone && this.droneBus) {
      while (this.droneTime < horizon + 0.2) {
        const sa = 138.59;
        const notes = [sa * 0.75, sa, sa, sa * 0.5];
        this.pluck(notes[this.droneIdx % 4], this.droneTime);
        this.droneIdx++;
        this.droneTime += this.droneIdx % 4 === 0 ? 1.3 : 0.95;
      }
    }
  }

  private dispatch() {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const q of this.queue) {
      if (!q.fired && q.time <= now + 0.012) {
        q.fired = true;
        this.onEvent?.(q.ev);
      }
    }
    this.queue = this.queue.filter((q) => !q.fired || q.time > now - 1);
    if (this.exhausted && this.queue.every((q) => q.fired) && now >= this.endTime - 0.01) {
      const end = this.onEnd;
      this.stop();
      end?.();
    }
  }

  /* ------------------------------ synthesis ------------------------------ */

  private env(g: GainNode, t: number, peak: number, decay: number, attack = 0.002) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private osc(type: OscillatorType, f0: number, f1: number, t: number, dur: number, peak: number, out: AudioNode, glide = 0.08) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + glide);
    this.env(g, t, peak, dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private noiseHit(t: number, type: BiquadFilterType, freq: number, q: number, dur: number, peak: number, out: AudioNode) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    this.env(g, t, peak, dur, 0.001);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  }

  private play(ev: RhythmEvent, t: number) {
    const out = this.run;
    if (!out) return;
    const sound = ev.sound ?? soundForBol(ev.bol);
    const acc = ev.accent === 2 ? 1.25 : ev.accent === 1 ? 1.08 : 0.9;
    switch (sound) {
      case 'thom':
        this.osc('sine', 150, 62, t, 0.32, 0.9 * acc, out, 0.11);
        this.noiseHit(t, 'lowpass', 420, 0.7, 0.05, 0.35 * acc, out);
        break;
      case 'dheem':
        this.osc('sine', 120, 58, t, 0.42, 0.75 * acc, out, 0.12);
        this.osc('sine', 300, 296, t, 0.7, 0.32 * acc, out);
        this.osc('triangle', 600, 594, t, 0.35, 0.12 * acc, out);
        this.noiseHit(t, 'bandpass', 1600, 1.2, 0.04, 0.25 * acc, out);
        break;
      case 'nam':
        this.osc('triangle', 780, 760, t, 0.14, 0.38 * acc, out, 0.02);
        this.osc('sine', 1560, 1540, t, 0.08, 0.16 * acc, out, 0.02);
        this.noiseHit(t, 'bandpass', 3200, 2, 0.035, 0.35 * acc, out);
        break;
      case 'ki':
        this.osc('triangle', 520, 500, t, 0.07, 0.22 * acc, out, 0.02);
        this.noiseHit(t, 'highpass', 2600, 0.8, 0.025, 0.2 * acc, out);
        break;
      case 'click':
        this.osc('square', 1200, 1200, t, 0.04, 0.12, out, 0.01);
        break;
      case 'clickHi':
        this.osc('square', 1800, 1800, t, 0.05, 0.16, out, 0.01);
        break;
      case 'rest':
        break;
    }
    if (ev.accent === 2 && this.settings.bells && sound !== 'click' && sound !== 'clickHi') this.bells(t);
  }

  /** A cluster of small bells shaken once — ghungroo on sam. */
  private bells(t: number) {
    const ctx = this.ctx!;
    const out = this.run!;
    for (let i = 0; i < 7; i++) {
      const tt = t + i * 0.009 + Math.random() * 0.006;
      const f = 4200 + Math.random() * 3600;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      this.env(g, tt, 0.05, 0.18 + Math.random() * 0.12, 0.001);
      o.connect(g).connect(out);
      o.start(tt);
      o.stop(tt + 0.4);
    }
    this.noiseHit(t, 'highpass', 6500, 0.7, 0.12, 0.08, out);
  }

  private pluck(f: number, t: number) {
    const ctx = this.ctx!;
    const bus = this.droneBus!;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.Q.value = 4;
    filt.frequency.setValueAtTime(2600, t);
    filt.frequency.exponentialRampToValueAtTime(700, t + 2.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
    filt.connect(g).connect(bus);
    for (const [mult, det] of [[1, 0], [1, 6], [2, -4], [3, 3]] as const) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f * mult;
      o.detune.value = det;
      const og = ctx.createGain();
      og.gain.value = 1 / (mult * 1.6);
      o.connect(og).connect(filt);
      o.start(t);
      o.stop(t + 3.7);
    }
  }

  /** Bright three-note bell arpeggio for completions. */
  chime() {
    const ctx = this.ensure();
    const out = this.master!;
    const t = ctx.currentTime + 0.02;
    [659.25, 830.61, 987.77, 1318.5].forEach((f, i) => {
      const tt = t + i * 0.12;
      for (const [m, p] of [[1, 0.22], [2.76, 0.06], [5.4, 0.025]] as const) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = f * m;
        this.env(g, tt, p, 1.8, 0.004);
        o.connect(g).connect(out);
        o.start(tt);
        o.stop(tt + 2);
      }
    });
  }

  /** Short UI tick for steppers and toggles. */
  tick() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 2200;
    this.env(g, ctx.currentTime, 0.03, 0.03);
    o.connect(g).connect(this.master!);
    o.start();
    o.stop(ctx.currentTime + 0.06);
  }
}

export const engine = new RhythmEngine();

/** Event source that loops through bols a fixed number of times. */
export function patternSource<M>(
  bols: string[],
  reps: number,
  kalam: 1 | 2 | 3,
  meta: (rep: number, index: number) => M,
  countInBeats = 0,
): () => RhythmEvent<M | { countIn: number }> | null {
  const sub = KALAM_SUBDIVISION[kalam];
  const lead = countInBeats * sub;
  let i = -lead;
  const total = bols.length * reps;
  return () => {
    if (i < 0) {
      const n = lead + i; // 0..lead-1
      i++;
      // count-in is in tala beats; emit `sub` events per beat
      return { bol: String(Math.floor(n / sub) + 1), accent: n % sub === 0 ? 1 : 0, sound: n % sub === 0 ? (n === 0 ? 'clickHi' : 'click') : 'rest', meta: { countIn: Math.floor(n / sub) + 1 } };
    }
    if (i >= total) return null;
    const rep = Math.floor(i / bols.length);
    const idx = i % bols.length;
    i++;
    return { bol: bols[idx], accent: idx === 0 ? 2 : idx % sub === 0 ? 1 : 0, meta: meta(rep, idx) };
  };
}
