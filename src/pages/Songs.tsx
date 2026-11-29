import { useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { songLanguages, songs, type Song, type SongLanguage } from '../data/songs';
import { IconSearch } from '../components/Icons';
import { norm, scriptGlyph } from '../lib/text';
import './Songs.css';


function highlight(text: string, q: string): ReactNode {
  if (!q) return text;
  const n = norm(text);
  const i = n.indexOf(q);
  if (i < 0) return text;
  // NFD can change length for precomposed letters; map by walking characters
  let start = -1;
  let end = -1;
  let acc = 0;
  for (let k = 0; k < text.length; k++) {
    const len = norm(text[k]).length;
    if (start < 0 && acc + len > i) start = k;
    acc += len;
    if (start >= 0 && acc >= i + q.length) {
      end = k + 1;
      break;
    }
  }
  if (start < 0 || end < 0) return text;
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

interface Hit {
  song: Song;
  field: 'meta' | 'lyric';
  line?: { transliteration: string; meaning: string };
}

export default function Songs() {
  const [params, setParams] = useSearchParams();
  const lang = (params.get('lang') as SongLanguage | null) ?? 'All';
  const category = params.get('cat') ?? 'All';
  const [query, setQuery] = useState(params.get('q') ?? '');
  const q = norm(query.trim());

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v === 'All' || !v) next.delete(k);
    else next.set(k, v);
    setParams(next, { replace: true });
  };

  const categories = useMemo(() => ['All', ...Array.from(new Set(songs.map((s) => s.category)))], []);

  const hits = useMemo<Hit[]>(() => {
    const out: Hit[] = [];
    for (const song of songs) {
      if (lang !== 'All' && song.language !== lang) continue;
      if (category !== 'All' && song.category !== category) continue;
      if (!q) {
        out.push({ song, field: 'meta' });
        continue;
      }
      const meta = norm([song.title, song.composer, song.raga, song.tala, song.deity, song.form, song.rasa].join(' '));
      if (meta.includes(q)) {
        out.push({ song, field: 'meta' });
        continue;
      }
      const line = song.sections
        .flatMap((s) => s.lines)
        .find((l) => norm(`${l.transliteration} ${l.meaning} ${l.original} ${l.words.map((w) => w.meaning).join(' ')}`).includes(q));
      if (line) out.push({ song, field: 'lyric', line });
    }
    return out;
  }, [lang, category, q]);

  const langCount = (l: SongLanguage) => songs.filter((s) => s.language === l).length;

  return (
    <div className="page songs">
      <header className="page-head">
        <div>
          <p className="kicker">
            <span className="tamil">பாடல்</span>
          </p>
          <h1>Song explorer</h1>
          <p className="lede">
            Before you can express a song, you need to know what every word means. Read each composition in its own script,
            word by word and line by line, with notes on the bhava to bring to it.
          </p>
        </div>
      </header>

      <div className="song-tools">
        <label className="search song-search">
          <IconSearch />
          <span className="sr-only">Search songs</span>
          <input
            className="input"
            placeholder="Search title, composer, raga, tala or lyrics"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setParam('q', e.target.value);
            }}
          />
        </label>
        <div className="lang-filter" role="group" aria-label="Filter by language">
          <button className="lang-btn" aria-pressed={lang === 'All'} onClick={() => setParam('lang', 'All')}>
            <span className="lang-glyph">✦</span>
            <span>
              All <small>{songs.length}</small>
            </span>
          </button>
          {songLanguages.map((l) => (
            <button key={l} className="lang-btn" aria-pressed={lang === l} onClick={() => setParam('lang', l)}>
              <span className={`lang-glyph script-${l}`}>{scriptGlyph[l]}</span>
              <span>
                {l} <small>{langCount(l)}</small>
              </span>
            </button>
          ))}
        </div>
        <label className="cat-filter">
          <span>Theme</span>
          <select className="input" value={category} onChange={(e) => setParam('cat', e.target.value)}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="song-count" aria-live="polite">
        {hits.length === songs.length ? `${songs.length} compositions` : `${hits.length} of ${songs.length} compositions`}
      </p>

      {hits.length === 0 ? (
        <div className="empty">
          <h3>No song matches</h3>
          <p>Try a composer like Annamacharya, a raga like Kanada, or a word from the lyrics such as “Krishna”.</p>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQuery('');
              setParams({}, { replace: true });
            }}
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <ul className="song-list">
          {hits.map(({ song, field, line }) => {
            const first = song.sections[0]?.lines[0];
            const lines = song.sections.reduce((a, s) => a + s.lines.length, 0);
            return (
              <li key={song.id}>
                <Link to={`/songs/${song.id}${q ? `?q=${encodeURIComponent(query.trim())}` : ''}`} className="song-row">
                  <span className={`song-glyph script-${song.language}`} aria-hidden>
                    {scriptGlyph[song.language]}
                  </span>
                  <div className="song-main">
                    <p className={`song-orig script-${song.language}`}>{first?.original}</p>
                    <h2>{highlight(song.title, q)}</h2>
                    <p className="song-by">
                      {highlight(song.composer, q)} <span>({song.composerEra})</span>
                    </p>
                    {field === 'lyric' && line && (
                      <p className="song-hit">
                        <span>{norm(line.transliteration).includes(q) || !norm(line.meaning).includes(q) ? 'In the lyrics:' : 'In the meaning:'}</span>{' '}
                        “{highlight(norm(line.transliteration).includes(q) || !norm(line.meaning).includes(q) ? line.transliteration : line.meaning, q)}”
                      </p>
                    )}
                  </div>
                  <dl className="song-meta">
                    <div>
                      <dt>Raga</dt>
                      <dd>{highlight(song.raga, q)}</dd>
                    </div>
                    <div>
                      <dt>Tala</dt>
                      <dd>{highlight(song.tala, q)}</dd>
                    </div>
                    <div>
                      <dt>Theme</dt>
                      <dd>{song.deity}</dd>
                    </div>
                    <div>
                      <dt>Lines</dt>
                      <dd>{lines} translated</dd>
                    </div>
                  </dl>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
