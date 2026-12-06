
import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { songs, type LyricLine, type Song } from '../data/songs';
import { IconLeft, IconRight } from '../components/Icons';
import { norm } from '../lib/text';
import './Songs.css';

type View = 'both' | 'words' | 'lines';

const VIEW_KEY = 'natyam.songview.v1';

type Preferences = {
  view: View;
  translit: boolean;
};

function loadView(): Preferences {
  try {
    const saved = JSON.parse(
      localStorage.getItem(VIEW_KEY) ?? '{}'
    );

    return {
      view: saved.view ?? 'both',
      translit: saved.translit ?? true,
    };
  } catch {
    return {
      view: 'both',
      translit: true,
    };
  }
}

// Individual lyric line component
function Line({
  line,
  view,
  translit,
  n,
  q,
}: {
  line: LyricLine;
  view: View;
  translit: boolean;
  n: number;
  q: string;
}) {
  const [focus, setFocus] = useState<number | null>(null);

  const showWords = view !== 'lines';
  const showLine = view !== 'words';

  const match =
    q &&
    norm(
      `${line.transliteration} ${line.meaning} ${line.words
        .map((w) => w.meaning)
        .join(' ')}`
    ).includes(q);

  return (
    <article className={`lyric ${match ? 'is-match' : ''}`}>
      <span className="lyric-n">{n}</span>

      <div className="lyric-body">

        {/* Word-by-word transliteration and meanings */}
        {showWords && (
          <ol className="gloss" aria-label="Word by word">
            {line.words.map((w, i) => (
              <li
                key={i}
                className={focus === i ? 'on' : ''}
                onMouseEnter={() => setFocus(i)}
                onMouseLeave={() => setFocus(null)}
              >
                {translit && <b>{w.word}</b>}
                <i>{w.meaning}</i>
              </li>
            ))}
          </ol>
        )}

        {/* Transliteration in line-by-line view */}
        {translit && !showWords && (
          <p className="lyric-tr">
            {line.words.map((w, i) => (
              <span
                key={i}
                className="tr-word"
                tabIndex={0}
                data-meaning={w.meaning}
              >
                {w.word}{' '}
              </span>
            ))}
          </p>
        )}

        {/* Complete English translation */}
        {showLine && (
          <div className="lyric-mean">
            <p className="lm-meaning">
              {line.meaning}
            </p>
          </div>
        )}

      </div>
    </article>
  );
}

export default function SongDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();

  const q = norm(params.get('q')?.trim() ?? '');

  const idx = songs.findIndex((s) => s.id === id);
  const song: Song | undefined = songs[idx];

  const [prefs, setPrefsState] = useState<Preferences>(loadView);

  // Update and save preferences
  const setPrefs = (p: Partial<Preferences>) => {
    setPrefsState((s) => {
      const updated = { ...s, ...p };

      localStorage.setItem(
        VIEW_KEY,
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  // Handle invalid song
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

  // Previous and next songs
  const prev =
    songs[(idx - 1 + songs.length) % songs.length];

  const next =
    songs[(idx + 1) % songs.length];

  // Calculate line numbering across sections
  const offsets = song.sections.map((_, si) =>
    song.sections
      .slice(0, si)
      .reduce((a, x) => a + x.lines.length, 0)
  );

  // Calculate total word count
  const wordCount = song.sections.reduce(
    (a, s) =>
      a +
      s.lines.reduce(
        (b, l) => b + l.words.length,
        0
      ),
    0
  );

  return (
    <div className="song-detail">

      {/* Song heading */}
      <header className="sd-hero">
        <div className="sd-hero-inner">

          <Link to="/songs" className="sd-back">
            <IconLeft />
            All songs
          </Link>

          <div className="sd-title">
            <div>
              <h1>{song.title}</h1>

              <p className="sd-by">
                {song.composer}, {song.composerEra}
              </p>
            </div>
          </div>

          {/* Song metadata - Form removed */}
          <dl className="sd-meta">
            {(
              [
                ['Raga', song.raga],
                ['Tala', song.tala],
                ['Language', song.language],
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

      {/* Main song content */}
      <div className="sd-body page">

        {/* Left sidebar */}
        <aside className="sd-aside">

          <section>
            <h2>About the song</h2>
            <p>{song.summary}</p>
          </section>

          {/* Abhinaya notes retained */}
          <section className="sd-notes">
            <h2>Abhinaya notes</h2>
            <p>{song.danceNotes}</p>
          </section>

          <p className="sd-stats">
            {song.sections.reduce(
              (a, s) => a + s.lines.length,
              0
            )}{' '}
            lines and {wordCount} words translated
          </p>

        </aside>

        {/* Right lyrics section */}
        <div className="sd-lyrics">

          {/* Translation controls */}
          <div
            className="sd-controls"
            role="toolbar"
            aria-label="Translation view"
          >

            <div
              className="seg"
              role="group"
              aria-label="Translation"
            >

              <button
                aria-pressed={prefs.view === 'both'}
                onClick={() => setPrefs({ view: 'both' })}
              >
                Both
              </button>

              <button
                aria-pressed={prefs.view === 'words'}
                onClick={() => setPrefs({ view: 'words' })}
              >
                Word by word
              </button>

              <button
                aria-pressed={prefs.view === 'lines'}
                onClick={() => setPrefs({ view: 'lines' })}
              >
                Line by line
              </button>

            </div>

            {/* Transliteration toggle only */}
            <div className="sd-toggles">

              <button
                className="toggle"
                aria-pressed={prefs.translit}
                onClick={() =>
                  setPrefs({
                    translit: !prefs.translit,
                  })
                }
              >
                Aa Transliteration
              </button>

            </div>

          </div>

          {/* Helpful tip */}
          {prefs.view === 'lines' && prefs.translit && (
            <p className="sd-tip">
              Hover or focus a word to see its meaning.
            </p>
          )}

          {/* Song sections */}
          {song.sections.map((sec, si) => (

            <section
              key={sec.name}
              className="sd-section"
            >

              <h2 className="sd-sec-name">
                <span>{sec.name}</span>
              </h2>

              {sec.lines.map((l, i) => (

                <Line
                  key={i}
                  line={l}
                  view={prefs.view}
                  translit={prefs.translit}
                  n={offsets[si] + i + 1}
                  q={q}
                />

              ))}

            </section>

          ))}

          {/* Previous and next song navigation */}
          <nav
            className="sd-pager"
            aria-label="More songs"
          >

            <Link to={`/songs/${prev.id}`}>
              <IconLeft />

              <span>
                <small>Previous</small>
                {prev.title}
              </span>
            </Link>

            <Link
              to={`/songs/${next.id}`}
              className="next"
            >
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
