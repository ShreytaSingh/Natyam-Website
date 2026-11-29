import type { Combination, PracticeSession, Kalam } from './store';
import { adavuById, adavus } from '../data/adavus';
import { KALAM_SUBDIVISION } from './audio';

const DAY = 86_400_000;

export function dayKey(t: number | Date) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function startOfDay(t: number | Date) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function startOfWeek(t: number | Date) {
  const d = new Date(startOfDay(t));
  const dow = (d.getDay() + 6) % 7; // Monday = 0
  return d.getTime() - dow * DAY;
}

export interface Stats {
  weekMinutes: number;
  weekSessions: number;
  todayMinutes: number;
  streak: number;
  bestStreak: number;
  totalSessions: number;
  totalMinutes: number;
  activeDays: number;
  /** minutes for Mon..Sun of the current week */
  week: { label: string; date: number; minutes: number; isToday: boolean; isFuture: boolean }[];
  favourite: { title: string; count: number } | null;
}

export function computeStats(sessions: PracticeSession[], now = Date.now()): Stats {
  const byDay = new Map<string, number>();
  for (const s of sessions) byDay.set(dayKey(s.at), (byDay.get(dayKey(s.at)) ?? 0) + s.durationSec);

  const weekStart = startOfWeek(now);
  const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, i) => {
    const date = weekStart + i * DAY;
    return {
      label,
      date,
      minutes: Math.round((byDay.get(dayKey(date)) ?? 0) / 60),
      isToday: dayKey(date) === dayKey(now),
      isFuture: date > startOfDay(now),
    };
  });
  const weekSec = sessions.filter((s) => s.at >= weekStart).reduce((a, s) => a + s.durationSec, 0);

  // streak: consecutive days with practice ending today (or yesterday if not yet today)
  let streak = 0;
  let cursor = startOfDay(now);
  if (!byDay.has(dayKey(cursor))) cursor -= DAY;
  while (byDay.has(dayKey(cursor))) {
    streak++;
    cursor -= DAY;
  }

  // best streak
  const days = [...byDay.keys()].sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const k of days) {
    const [y, m, d] = k.split('-').map(Number);
    const t = new Date(y, m - 1, d).getTime();
    run = prev !== null && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }

  const counts = new Map<string, number>();
  for (const s of sessions) counts.set(s.title, (counts.get(s.title) ?? 0) + 1);
  let favourite: Stats['favourite'] = null;
  for (const [title, count] of counts) if (!favourite || count > favourite.count) favourite = { title, count };

  return {
    weekMinutes: Math.round(weekSec / 60),
    weekSessions: sessions.filter((s) => s.at >= weekStart).length,
    todayMinutes: Math.round((byDay.get(dayKey(now)) ?? 0) / 60),
    streak,
    bestStreak: Math.max(best, streak),
    totalSessions: sessions.length,
    totalMinutes: Math.round(sessions.reduce((a, s) => a + s.durationSec, 0) / 60),
    activeDays: byDay.size,
    week,
    favourite,
  };
}

/** Daily minutes for a calendar heatmap ending this week (columns = weeks, Mon-first). */
export function heatmap(sessions: PracticeSession[], weeks = 18, now = Date.now()) {
  const byDay = new Map<string, number>();
  for (const s of sessions) byDay.set(dayKey(s.at), (byDay.get(dayKey(s.at)) ?? 0) + s.durationSec);
  const start = startOfWeek(now) - (weeks - 1) * 7 * DAY;
  const cols: { date: number; minutes: number; future: boolean }[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const date = start + (w * 7 + d) * DAY;
      col.push({ date, minutes: Math.round((byDay.get(dayKey(date)) ?? 0) / 60), future: date > now });
    }
    cols.push(col);
  }
  return cols;
}

export function formatDuration(sec: number) {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m < 60) return r ? `${m}m ${r}s` : `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function formatClock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function relativeDay(t: number, now = Date.now()) {
  const diff = Math.round((startOfDay(now) - startOfDay(t)) / DAY);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return new Date(t).toLocaleDateString(undefined, { weekday: 'long' });
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: diff > 300 ? 'numeric' : undefined });
}

export function comboCounts(c: Pick<Combination, 'steps' | 'loops'>) {
  const perLoop = c.steps.reduce((a, s) => a + (adavuById(s.adavuId)?.bols.length ?? 0) * s.reps, 0);
  return { perLoop, total: perLoop * c.loops };
}

export function estimateSeconds(events: number, bpm: number, kalam: Kalam) {
  return (events * 60) / (bpm * KALAM_SUBDIVISION[kalam]);
}

/* ------------------------------- demo data ------------------------------- */

export function demoSeed() {
  const now = Date.now();
  const sessions: Omit<PracticeSession, 'id' | 'userId'>[] = [];
  const pick = (i: number) => adavus[(i * 7) % adavus.length];
  // ~6 weeks of practice with a live streak and a few gaps
  for (let d = 41; d >= 0; d--) {
    if (d > 3 && (d % 6 === 0 || d % 11 === 0)) continue;
    const n = d === 0 ? 1 : 1 + (d % 3 === 0 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const a = pick(d + k * 3);
      const bpm = [64, 72, 80, 90, 100][(d + k) % 5];
      const reps = [8, 12, 16][(d + k) % 3];
      const dur = Math.round(((a.bols.length * reps * 60) / bpm) + 240 + ((d * 137 + k * 311) % 780));
      sessions.push({
        kind: 'adavu',
        refId: a.id,
        title: a.name,
        level: a.level,
        bpm,
        kalam: 1,
        reps,
        targetReps: reps,
        durationSec: dur,
        completed: true,
        at: startOfDay(now - d * DAY) + (7 + ((d * 5) % 12)) * 3_600_000 + k * 1_800_000,
      });
    }
  }
  // Ensure the latest session is earlier today but not in the future
  const last = sessions[sessions.length - 1];
  last.at = Math.min(last.at, now - 40 * 60_000);
  const combos: Omit<Combination, 'id' | 'userId'>[] = [
    {
      name: 'Morning Jathi Practice',
      bpm: 72,
      kalam: 1,
      loops: 2,
      steps: [
        { uid: 's1', adavuId: 'tatta-1', reps: 4 },
        { uid: 's2', adavuId: 'natta-2', reps: 4 },
        { uid: 's3', adavuId: 'kuditta-mettu-1', reps: 2 },
        { uid: 's4', adavuId: 'teermanam-1', reps: 3 },
      ],
      createdAt: now - 9 * DAY,
      updatedAt: now - 2 * DAY,
    },
    {
      name: 'Alarippu Warm-up',
      bpm: 64,
      kalam: 1,
      loops: 1,
      steps: [
        { uid: 'a1', adavuId: 'mettu-1', reps: 4 },
        { uid: 'a2', adavuId: 'visharu-1', reps: 2 },
        { uid: 'a3', adavuId: 'teermanam-2', reps: 1 },
      ],
      createdAt: now - 20 * DAY,
      updatedAt: now - 5 * DAY,
    },
  ];
  sessions.push({
    kind: 'combination',
    refId: 'demo',
    title: 'Morning Jathi Practice',
    level: 'Intermediate',
    bpm: 72,
    kalam: 1,
    reps: 2,
    targetReps: 2,
    durationSec: 260,
    completed: true,
    at: now - 3 * DAY,
  });
  return { sessions, combos };
}
