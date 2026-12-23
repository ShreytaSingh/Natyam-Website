import { useEffect, useRef, useState } from 'react';
import './RecordedAudioPlayer.css';

interface RecordedAudioPlayerProps {
  src: string;
  label?: string;
  dark?: boolean;
  onPlay?: () => void;
}

const SPEEDS = [0.75, 1, 1.25] as const;

export function RecordedAudioPlayer({ src, label, dark = false, onPlay }: RecordedAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [speed, setSpeed] = useState<number>(1);
  const [loop, setLoop] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed, src]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = loop;
    }
  }, [loop]);

  // Reset playback when switching to a different recording
  useEffect(() => {
    const el = audioRef.current;
    return () => {
      if (el) {
        el.pause();
      }
    };
  }, [src]);

  return (
    <div className={`rec-player ${dark ? 'rec-dark' : ''}`}>
      {label && <p className="rec-label">{label}</p>}
      <audio
        ref={audioRef}
        src={src}
        controls
        preload="metadata"
        loop={loop}
        onPlay={() => onPlay?.()}
        className="rec-audio"
      />
      <div className="rec-controls">
        <div className="rec-speeds" role="group" aria-label="Playback speed">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              className={`rec-chip ${speed === s ? 'on' : ''}`}
              aria-pressed={speed === s}
              onClick={() => setSpeed(s)}
            >
              {s}×
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`rec-chip ${loop ? 'on' : ''}`}
          aria-pressed={loop}
          onClick={() => setLoop((v) => !v)}
        >
          {loop ? 'Looping' : 'Loop'}
        </button>
      </div>
    </div>
  );
}
