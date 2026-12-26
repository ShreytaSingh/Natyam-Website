
import { useEffect, useMemo, useRef, useState } from 'react';
import { adavuById } from '../data/adavus';
import type { ComboStep } from '../lib/store';
import './ComboPlayer.css';

interface PlayableCombo {
  id?: string;
  name: string;
  bpm: number;
  kalam: number;
  loops: number;
  steps: ComboStep[];
}

interface Clip {
  name: string;
  url: string;
  reps: number;
}

type PlayerStatus = 'idle' | 'preparing' | 'ready' | 'playing' | 'paused' | 'done' | 'error';

function audioContextConstructor() {
  return window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
}

function encodeWav(buffer: AudioBuffer): Blob {
  const channels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const frames = buffer.length;
  const bytesPerSample = 2;
  const dataSize = frames * channels * bytesPerSample;
  const output = new ArrayBuffer(44 + dataSize);
  const view = new DataView(output);

  const writeText = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
  };

  writeText(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeText(8, 'WAVE');
  writeText(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * bytesPerSample, true);
  view.setUint16(32, channels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeText(36, 'data');
  view.setUint32(40, dataSize, true);

  const channelData = Array.from(
    { length: channels },
    (_, channel) => buffer.getChannelData(channel),
  );

  let offset = 44;

  for (let frame = 0; frame < frames; frame++) {
    for (let channel = 0; channel < channels; channel++) {
      const sample = Math.max(-1, Math.min(1, channelData[channel][frame]));
      view.setInt16(
        offset,
        sample < 0 ? sample * 0x8000 : sample * 0x7fff,
        true,
      );
      offset += 2;
    }
  }

  return new Blob([output], { type: 'audio/wav' });
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function ComboPlayer({
  combo,
  onClose,
}: {
  combo: PlayableCombo;
  onClose: () => void;
}) {
  const clips = useMemo<Clip[]>(() => {
    return combo.steps.map((step) => {
      const adavu = adavuById(step.adavuId);
      return {
        name: adavu?.name ?? step.adavuId,
        url: adavu?.audioUrl ?? '',
        reps: Math.max(1, step.reps || 1),
      };
    });
  }, [combo.steps]);

  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [error, setError] = useState('');
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentClip, setCurrentClip] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const downloadUrlRef = useRef('');
  const mountedRef = useRef(true);

  const totalRepetitions = clips.reduce(
    (sum, clip) => sum + clip.reps,
    0,
  ) * Math.max(1, combo.loops || 1);

  useEffect(() => {
    mountedRef.current = true;
    document.body.style.overflow = 'hidden';

    return () => {
      mountedRef.current = false;
      document.body.style.overflow = '';

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }

      if (downloadUrlRef.current) {
        URL.revokeObjectURL(downloadUrlRef.current);
      }
    };
  }, []);

  const prepareAudio = async () => {
    if (!clips.length) {
      setError('Your combination has no Adavu steps.');
      setStatus('error');
      return;
    }

    const missing = clips.filter((clip) => !clip.url);

    if (missing.length) {
      setError(
        `Audio recording unavailable for: ${missing.map((clip) => clip.name).join(', ')}. Remove these steps or add their recordings first.`,
      );
      setStatus('error');
      return;
    }

    const AudioContextClass = audioContextConstructor();

    if (!AudioContextClass) {
      setError('Your browser does not support audio processing.');
      setStatus('error');
      return;
    }

    setStatus('preparing');
    setError('');

    try {
      const context = new AudioContextClass();

      try {
        const decoded = await Promise.all(
          clips.map(async (clip) => {
            const response = await fetch(clip.url);

            if (!response.ok) {
              throw new Error(`Could not load ${clip.name}. Check its audio file.`);
            }

            const data = await response.arrayBuffer();
            return context.decodeAudioData(data);
          }),
        );

        const sequence: AudioBuffer[] = [];

        for (let loop = 0; loop < Math.max(1, combo.loops || 1); loop++) {
          for (let index = 0; index < clips.length; index++) {
            const clip = clips[index];

            for (let rep = 0; rep < clip.reps; rep++) {
              sequence.push(decoded[index]);
            }
          }
        }

        const sampleRate = decoded[0].sampleRate;
        const channels = Math.max(...decoded.map((item) => item.numberOfChannels));

        const totalFrames = sequence.reduce(
          (sum, item) =>
            sum + Math.ceil(item.duration * sampleRate),
          0,
        );

        const offline = new OfflineAudioContext(
          channels,
          totalFrames,
          sampleRate,
        );

        let startAt = 0;

        for (const item of sequence) {
          const source = offline.createBufferSource();
          const buffer = offline.createBuffer(
            channels,
            item.length,
            item.sampleRate,
          );

          for (let channel = 0; channel < channels; channel++) {
            const sourceChannel = Math.min(
              channel,
              item.numberOfChannels - 1,
            );
            buffer.copyToChannel(
              item.getChannelData(sourceChannel),
              channel,
            );
          }

          source.buffer = buffer;
          source.connect(offline.destination);
          source.start(startAt);

          startAt += item.duration;
        }

        const combined = await offline.startRendering();
        const wav = encodeWav(combined);
        const url = URL.createObjectURL(wav);

        if (!mountedRef.current) {
          URL.revokeObjectURL(url);
          return;
        }

        if (downloadUrlRef.current) {
          URL.revokeObjectURL(downloadUrlRef.current);
        }

        downloadUrlRef.current = url;
        setDownloadUrl(url);
        setDuration(combined.duration);
        setCurrentTime(0);
        setCurrentClip(clips[0]?.name ?? '');
        setStatus('ready');

        if (audioRef.current) {
          audioRef.current.src = url;
          audioRef.current.load();
        }
      } finally {
        await context.close();
      }
    } catch (err) {
      console.error('Combination audio preparation failed:', err);

      if (mountedRef.current) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to prepare the combination audio.',
        );
        setStatus('error');
      }
    }
  };

  const playAudio = async () => {
    const audio = audioRef.current;
    if (!audio || !downloadUrl) return;

    try {
      await audio.play();
      setStatus('playing');
    } catch (err) {
      console.error('Audio playback failed:', err);
      setError('Playback could not start. Please press Play again.');
      setStatus('error');
    }
  };

  const pauseAudio = () => {
    audioRef.current?.pause();
    setStatus('paused');
  };

  const restartAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    setCurrentTime(0);
    await playAudio();
  };

  const stopAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
    setCurrentTime(0);
    setStatus('ready');
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;

    setCurrentTime(audio.currentTime);

    if (!audio.duration || !clips.length) return;

    const loopCount = Math.max(1, combo.loops || 1);
    let elapsed = audio.currentTime;
    let activeName = clips[0].name;

    for (let loop = 0; loop < loopCount; loop++) {
      for (const clip of clips) {
        const audioIndex = clips.indexOf(clip);
        const clipDuration = audioDurationRef.current[audioIndex] ?? 0;
        const totalClipDuration = clipDuration * clip.reps;

        if (elapsed < totalClipDuration) {
          activeName = clip.name;
          setCurrentClip(activeName);
          return;
        }

        elapsed -= totalClipDuration;
      }
    }

    setCurrentClip(activeName);
  };

  const audioDurationRef = useRef<number[]>([]);

  useEffect(() => {
    if (!downloadUrl) return;

    const audio = audioRef.current;
    if (!audio) return;

    const updateDurations = async () => {
      try {
        const AudioContextClass = audioContextConstructor();
        if (!AudioContextClass) return;

        const context = new AudioContextClass();

        try {
          const values = await Promise.all(
            clips.map(async (clip) => {
              const response = await fetch(clip.url);
              const data = await response.arrayBuffer();
              const buffer = await context.decodeAudioData(data);
              return buffer.duration;
            }),
          );

          audioDurationRef.current = values;
        } finally {
          await context.close();
        }
      } catch (err) {
        console.warn('Could not calculate individual clip durations:', err);
      }
    };

    void updateDurations();
  }, [downloadUrl, clips]);

  const handleEnded = () => {
    setCurrentTime(duration);
    setStatus('done');
  };

  return (
    <div className="combo-player-backdrop" onClick={onClose}>
      <section
        className="combo-player"
        role="dialog"
        aria-modal="true"
        aria-label="Combination practice player"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="combo-player-close"
          type="button"
          onClick={onClose}
          aria-label="Close player"
        >
          ×
        </button>

        <div className="combo-player-heading">
          <span className="combo-player-eyebrow">NATYAM · PRACTICE MODE</span>
          <h2>{combo.name || 'Your Combination'}</h2>
          <p>Your selected Adavus, played in sequence.</p>
        </div>

        <div className="combo-player-summary">
          <div>
            <strong>{clips.length}</strong>
            <span>Adavu steps</span>
          </div>
          <div>
            <strong>{totalRepetitions}</strong>
            <span>Total repetitions</span>
          </div>
          <div>
            <strong>{combo.loops || 1}×</strong>
            <span>Sequence loops</span>
          </div>
        </div>

        <div className="combo-player-track">
          <span className="combo-player-label">NOW PLAYING</span>
          <h3>{currentClip || 'Ready when you are'}</h3>

          <div className="combo-player-progress">
            <div
              className="combo-player-progress-fill"
              style={{
                width: `${duration ? (currentTime / duration) * 100 : 0}%`,
              }}
            />
          </div>

          <div className="combo-player-time">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <audio
          ref={audioRef}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          preload="auto"
        />

        {error && (
          <div className="combo-player-error" role="alert">
            {error}
          </div>
        )}

        <div className="combo-player-controls">
          {status === 'idle' || status === 'preparing' || status === 'error' ? (
            <button
              className="combo-player-primary"
              type="button"
              onClick={prepareAudio}
              disabled={status === 'preparing'}
            >
              {status === 'preparing' ? 'Preparing audio…' : 'Prepare combination'}
            </button>
          ) : (
            <>
              <button
                className="combo-player-secondary"
                type="button"
                onClick={restartAudio}
              >
                ↺ Restart
              </button>

              {status === 'playing' ? (
                <button
                  className="combo-player-primary"
                  type="button"
                  onClick={pauseAudio}
                >
                  Ⅱ Pause
                </button>
              ) : (
                <button
                  className="combo-player-primary"
                  type="button"
                  onClick={playAudio}
                >
                  ▶ {status === 'done' ? 'Play again' : 'Play'}
                </button>
              )}

              <button
                className="combo-player-secondary"
                type="button"
                onClick={stopAudio}
              >
                ■ End
              </button>
            </>
          )}
        </div>

        <div className="combo-player-download">
          <a
            className={`combo-player-download-link ${downloadUrl ? '' : 'is-disabled'}`}
            href={downloadUrl || undefined}
            download={`${(combo.name || 'natyam-combination')
              .trim()
              .replace(/[^a-z0-9]+/gi, '-')
              .toLowerCase()}.wav`}
            aria-disabled={!downloadUrl}
            onClick={(event) => {
              if (!downloadUrl) event.preventDefault();
            }}
          >
            ↓ Download combined audio (WAV)
          </a>
        </div>

        <div className="combo-player-footer">
          Original recordings are played at their original speed and pitch.
        </div>
      </section>
    </div>
  );
}
