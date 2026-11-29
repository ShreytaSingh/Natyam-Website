import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { songs, type LyricLine, type Song } from '../data/songs';
import { IconLeft, IconRight } from '../components/Icons';
import { LotusMark } from '../components/Motifs';
import { norm, scriptGlyph } from '../lib/text';
import './Songs.css';

type View = 'both' | 'words' | 'lines';
const VIEW_KEY = 'natyam.songview.v1';

function loadView(): { view: View; script: boolean; translit: boolean } {
  try {
    return { view: 'both', script: true, translit: true, ...JSON.parse(localStorage.getItem(VIEW_KEY) ?? '{}') };
  } catch {
    return { view: 'both', script: true, translit: true };
  }
}

function Line({ line, song, view, script, translit, n, q }: { line: LyricLine; song: Song; view: View; script: boolean; translit: boolean; n: number; q: string }) {
  const [focus, setFocus] = useState<number | null>(null);
  const showWords = view !== 'lines';
  const showLine = view !== 'words';
  const match = q && norm(`${line.transliteration} ${line.meaning} ${line.original}`).includes(q);
  return (
    <article className={`lyric ${match ? 'is-match' : ''}`}>
      <span className="lyric-n">{n}</span>
      <div className="lyric-body">
        {script && <p className={`lyric-orig script-${song.language}`} lang={langCode[song.language]}>{line.original}</p>}
        {translit && !showWords && (
          <p className="lyric-tr">
            {line.words.map((w, i) => (
              <span key={i} className="tr-word" tabIndex={0} data-meaning={w.meaning}>
                {w.word}{' '}
              </span>
            ))}
          </p>
        )}
        {showWords && (
          <ol className="gloss" aria-label="Word by word">
            {line.words.map((w, i) => (
              <li key={i} className={focus === i ? 'on' : ''} onMouseEnter={() => setFocus(i)} onMouseLeave={() => setFocus(null)}>
                {translit && <b>{w.word}</b>}
                <i>{w.meaning}</i>
              </li>
            ))}
          </ol>
        )}
        {showLine && (
          <div className="lyric-mean">
            <p className="lm-meaning">{line.meaning}</p>
            <p className="lm-bhava">
              <LotusMark size={18} />
              <span>
                <strong>For the dancer:</strong> {line.bhava}
              </span>
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

const langCode = { Kannada: 'kn', Tamil: 'ta', Telugu: 'te', Sanskrit: 'sa' } as const;

export default function SongDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const q = norm(params.get('q')?.trim() ?? '');
  const idx = songs.findIndex((s) => s.id === id);
  const song = songs[idx];
  const [prefs, setPrefsState] = useState(loadView);
  const setPrefs = (p: Partial<typeof prefs>) =>
    setPrefsState((s) => {
      const n = { ...s, ...p };
      localStorage.setItem(VIEW_KEY, JSON.stringify(n));
      return n;
    });

  if (!song) {
    return (
      <div className="page">
        <div className="empty">
          <h3>This song is not in the explorer</h3>
          <p>The link may be out of date.</p>
          <Link to="/songs" className="btn btn-sm">
            Browse all songs
          </Link>
        </div>
      </div>
    );
  }

  const prev = songs[(idx - 1 + songs.length) % songs.length];
  const next = songs[(idx + 1) % songs.length];
  const offsets = song.sections.map((_, si) => song.sections.slice(0, si).reduce((a, x) => a + x.lines.length, 0));
  const wordCount = song.sections.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.words.length, 0), 0);

  return (
    <div className="song-detail">
      <header className="sd-hero">
        <div className="sd-hero-inner">
          <Link to="/songs" className="sd-back">
            <IconLeft /> All songs
          </Link>
          <div className="sd-title">
            <span className={`sd-glyph script-${song.language}`} aria-hidden>
              {scriptGlyph[song.language]}
            </span>
            <div>
              <p className={`sd-orig script-${song.language}`}>{song.sections[0]?.lines[0]?.original}</p>
              <h1>{song.title}</h1>
              <p className="sd-by">
                {song.composer}, {song.composerEra}
              </p>
            </div>
          </div>
          <dl className="sd-meta">
            {(
              [
                ['Raga', song.raga],
                ['Tala', song.tala],
                ['Language', song.language],
                ['Form', song.form],
                ['Deity or theme', song.deity],
                ['Rasa', song.rasa],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="sd-body page">
        <aside className="sd-aside">
          <section>
            <h2>About the song</h2>
            <p>{song.summary}</p>
          </section>
          <section className="sd-notes">
            <h2>Abhinaya notes</h2>
            <p>{song.danceNotes}</p>
          </section>
          <p className="sd-stats">
            {song.sections.reduce((a, s) => a + s.lines.length, 0)} lines and {wordCount} words translated
          </p>
        </aside>

        <div className="sd-lyrics">
          <div className="sd-controls" role="toolbar" aria-label="Translation view">
            <div className="seg" role="group" aria-label="Translation">
              <button aria-pressed={prefs.view === 'both'} onClick={() => setPrefs({ view: 'both' })}>
                Both
              </button>
              <button aria-pressed={prefs.view === 'words'} onClick={() => setPrefs({ view: 'words' })}>
                Word by word
              </button>
              <button aria-pressed={prefs.view === 'lines'} onClick={() => setPrefs({ view: 'lines' })}>
                Line by line
              </button>
            </div>
            <div className="sd-toggles">
              <button className="toggle" aria-pressed={prefs.script} onClick={() => setPrefs({ script: !prefs.script })}>
                <span className={`script-${song.language}`}>{scriptGlyph[song.language]}</span> Original script
              </button>
              <button className="toggle" aria-pressed={prefs.translit} onClick={() => setPrefs({ translit: !prefs.translit })}>
                Aa Transliteration
              </button>
            </div>
          </div>
          {prefs.view === 'lines' && prefs.translit && <p className="sd-tip">Hover or focus a word to see its meaning.</p>}

          {song.sections.map((sec, si) => (
            <section key={sec.name} className="sd-section">
              <h2 className="sd-sec-name">
                <span>{sec.name}</span>
              </h2>
              {sec.lines.map((l, i) => (
                <Line key={i} line={l} song={song} view={prefs.view} script={prefs.script} translit={prefs.translit} n={offsets[si] + i + 1} q={q} />
              ))}
            </section>
          ))}

          <nav className="sd-pager" aria-label="More songs">
            <Link to={`/songs/${prev.id}`}>
              <IconLeft />
              <span>
                <small>Previous</small>
                {prev.title}
              </span>
            </Link>
            <Link to={`/songs/${next.id}`} className="next">
              <span>
                <small>Next</small>
                {next.title}
              </span>
              <IconRight />
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}
