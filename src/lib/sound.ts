import { useEffect, useState } from 'react';
import { engine } from './audio';

const KEY = 'natyam.sound.v1';

export interface SoundPrefs {
  volume: number;
  drone: boolean;
  bells: boolean;
  countIn: boolean;
}

function load(): SoundPrefs {
  try {
    return { volume: 0.8, drone: false, bells: true, countIn: true, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { volume: 0.8, drone: false, bells: true, countIn: true };
  }
}

export function useSoundPrefs() {
  const [prefs, setPrefs] = useState<SoundPrefs>(load);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(prefs));
    engine.setVolume(prefs.volume);
    engine.setDrone(prefs.drone);
    engine.setBells(prefs.bells);
  }, [prefs]);
  return [prefs, (p: Partial<SoundPrefs>) => setPrefs((s) => ({ ...s, ...p }))] as const;
}

