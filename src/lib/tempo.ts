export const TEMPO_MIN = 60;
export const TEMPO_MAX = 120;
export const tempoPresets = [
  { bpm: 60, name: 'Vilambita', note: 'slow' },
  { bpm: 90, name: 'Madhya', note: 'medium' },
  { bpm: 120, name: 'Druta', note: 'fast' },
];
export const clampTempo = (v: number) => Math.min(TEMPO_MAX, Math.max(TEMPO_MIN, Math.round(v)));
export const kalamInfo = [
  { k: 1 as const, name: 'First speed', short: '1st', note: 'one syllable per beat' },
  { k: 2 as const, name: 'Second speed', short: '2nd', note: 'two syllables per beat' },
  { k: 3 as const, name: 'Third speed', short: '3rd', note: 'four syllables per beat' },
];
