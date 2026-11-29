import type { SoundPrefs } from '../lib/sound';
import { IconBell, IconDrone, IconVolume } from './Icons';

export function SoundControls({ prefs, set }: { prefs: SoundPrefs; set: (p: Partial<SoundPrefs>) => void }) {
  return (
    <div className="sound">
      <label className="sound-vol">
        <IconVolume />
        <span className="sr-only">Volume</span>
        <input
          type="range"
          className="range"
          min={0}
          max={1}
          step={0.05}
          value={prefs.volume}
          style={{ ['--pct' as string]: `${prefs.volume * 100}%` }}
          onChange={(e) => set({ volume: Number(e.target.value) })}
        />
      </label>
      <div className="sound-toggles">
        <button type="button" className="toggle" aria-pressed={prefs.bells} onClick={() => set({ bells: !prefs.bells })}>
          <IconBell />
          Ghungroo on samam
        </button>
        <button type="button" className="toggle" aria-pressed={prefs.drone} onClick={() => set({ drone: !prefs.drone })}>
          <IconDrone />
          Tanpura drone
        </button>
        <button type="button" className="toggle" aria-pressed={prefs.countIn} onClick={() => set({ countIn: !prefs.countIn })}>
          <span className="toggle-num">4</span>
          Count in
        </button>
      </div>
    </div>
  );
}
