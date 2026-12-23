import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adavuById, adavus, extraRecordings, families, familyById, levelInfo, levels, type Adavu } from '../data/adavus';
import { engine, patternSource } from '../lib/audio';
import type { Level } from '../lib/store';
import { LevelBadge, Modal } from '../components/ui';
import { RecordedAudioPlayer } from '../components/RecordedAudioPlayer';
import { IconLayers, IconPause, IconPlay, IconSearch } from '../components/Icons';
import './AdavuLibrary.css';

function BolCells({ bols, active }: { bols: string[]; active: number }) {
  return (
    <ol className={`bol-cells ${bols.length > 8 ? 'long' : ''}`} aria-label={`Solkattu: ${bols.join(' ')}`}>
      {bols.map((b, i) => (
        <li key={i} className={`${i === active ? 'on' : ''} ${i % 8 === 0 ? 'sam' : ''}`}>
          {b === '-' ? '·' : b}
        </li>
      ))}
    </ol>
  );
}

export default function AdavuLibrary() {
  const [params, setParams] = useSearchParams();
  const level = (params.get('level') as Level | null) ?? 'All';
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<{ id: string; idx: number } | null>(null);
  const detail = adavuById(params.get('open'));

  useEffect(() => () => engine.stop(), []);

  const setLevel = (l: Level | 'All') => {
    const next = new URLSearchParams(params);
    if (l === 'All') next.delete('level');
    else next.set('level', l);
    setParams(next, { replace: true });
  };
  const open = (a: Adavu | null) => {
    const next = new URLSearchParams(params);
    if (a) next.set('open', a.id);
    else next.delete('open');
    setParams(next, { replace: true });
  };

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      adavus.filter((a) => {
        if (level !== 'All' && a.level !== level) return false;
        if (!q) return true;
        const fam = familyById(a.familyId);
        return [a.name, fam.name, fam.meaning, a.summary, a.bols.join(' '), fam.tamil].join(' ').toLowerCase().includes(q);
      }),
    [level, q],
  );
  const grouped = families
    .map((f) => ({ family: f, items: filtered.filter((a) => a.familyId === f.id) }))
    .filter((g) => g.items.length);

  const togglePreview = (a: Adavu) => {
    if (preview?.id === a.id) {
      engine.stop();
      setPreview(null);
      return;
    }
    engine.bpm = levelInfo[a.level].defaultBpm + 8;
    engine.kalam = 1;
    setPreview({ id: a.id, idx: -1 });
    engine.start(
      patternSource(a.bols, 2, 1, (_r, i) => i),
      (ev) => setPreview({ id: a.id, idx: ev.meta as number }),
      () => setPreview(null),
    );
  };

  const counts = Object.fromEntries(levels.map((l) => [l, adavus.filter((a) => a.level === l).length]));

  return (
    <div className="page library">
      <header className="page-head">
        <div>
          <p className="kicker">
            <span className="tamil">அடவு</span>
          </p>
          <h1>Adavu library</h1>
          <p className="lede">
            The building blocks of Bharatanatyam: a step, a hand position and a rhythm that move together. Preview any adavu
            to hear its solkattu, then practise it at your own tempo.
          </p>
        </div>
      </header>

      <div className="lib-tools">
        <div className="seg" role="group" aria-label="Filter by level">
          <button aria-pressed={level === 'All'} onClick={() => setLevel('All')}>
            All <span className="count">{adavus.length}</span>
          </button>
          {levels.map((l) => (
            <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>
              {l} <span className="count">{counts[l]}</span>
            </button>
          ))}
        </div>
        <label className="search">
          <IconSearch />
          <span className="sr-only">Search adavus</span>
          <input className="input" placeholder='Search by name or bol, like "Tai hat"' value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {grouped.length === 0 && (
        <div className="empty">
          <h3>No adavu matches "{query}"</h3>
          <p>Try a family name such as Natta, or a syllable such as Dhit.</p>
          <button className="btn btn-ghost btn-sm" onClick={() => setQuery('')}>
            Clear search
          </button>
        </div>
      )}

      <div className="families">
        {grouped.map(({ family, items }) => (
          <section key={family.id} className={`family lvl-${family.level}`} aria-labelledby={`fam-${family.id}`}>
            <div className="family-intro">
              <p className="family-tamil tamil">{family.tamil}</p>
              <h2 id={`fam-${family.id}`}>{family.name}</h2>
              <p className="family-meaning">{family.meaning}</p>
              <LevelBadge level={family.level} />
              <p className="family-desc">{family.description}</p>
            </div>
            <ul className="variations">
              {items.map((a) => {
                const isPrev = preview?.id === a.id;
                return (
                  <li key={a.id} className={`var ${isPrev ? 'is-preview' : ''}`}>
                    <button className="var-num" onClick={() => open(a)} aria-label={`Details for ${a.name}`}>
                      {a.variation}
                    </button>
                    <div className="var-body">
                      <div className="var-title-row">
                        <button className="var-title" onClick={() => open(a)}>
                          {a.name}
                        </button>
                        {a.audioUrl && (
                          <button type="button" className="audio-pill" onClick={() => open(a)} title="Open recorded audio">
                            Recorded audio
                          </button>
                        )}
                      </div>
                      <p>{a.summary}</p>
                      <BolCells bols={a.bols} active={isPrev ? preview.idx : -1} />
                    </div>
                    <div className="var-actions">
                      <button className={`icon-btn prev-btn ${isPrev ? 'on' : ''}`} onClick={() => togglePreview(a)} aria-label={isPrev ? `Stop preview of ${a.name}` : `Preview ${a.name}`} title="Preview the rhythm">
                        {isPrev ? <IconPause /> : <IconPlay />}
                      </button>
                      <Link to={`/practice?adavu=${a.id}`} className="btn btn-sm">
                        Practise
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <section className="extra-recordings" aria-labelledby="extra-rec-heading">
        <div className="extra-rec-head">
          <h2 id="extra-rec-heading">Additional practice recordings</h2>
          <p className="lede">
            Nadai, korvai and set recordings bundled for rhythm practice. Adjust playback speed or loop any track.
          </p>
        </div>
        <div className="extra-rec-grid">
          {extraRecordings.map((rec) => (
            <article key={rec.id} className="extra-rec-card">
              <div className="extra-rec-meta">
                <span className="extra-rec-cat">{rec.category}</span>
                <span className="extra-rec-dur">{rec.duration}</span>
              </div>
              <h3>{rec.title}</h3>
              <p>{rec.note}</p>
              <RecordedAudioPlayer
                src={rec.audioUrl}
                onPlay={() => {
                  engine.stop();
                  setPreview(null);
                }}
              />
            </article>
          ))}
        </div>
      </section>

      <Modal open={!!detail} onClose={() => open(null)} title={detail?.name ?? 'Adavu'} side>
        {detail && <AdavuDetail adavu={detail} onPlayAudio={() => { engine.stop(); setPreview(null); }} />}
      </Modal>
    </div>
  );
}

function AdavuDetail({ adavu, onPlayAudio }: { adavu: Adavu; onPlayAudio: () => void }) {
  const fam = familyById(adavu.familyId);
  const siblings = adavus.filter((a) => a.familyId === fam.id && a.id !== adavu.id);
  return (
    <article className="adavu-detail">
      <p className="family-tamil tamil">{fam.tamil}</p>
      <h2>{adavu.name}</h2>
      <div className="ad-tags">
        <LevelBadge level={adavu.level} />
        <span className="ad-count">{adavu.bols.length} counts per round</span>
      </div>
      <p className="ad-summary">{adavu.summary}</p>
      {adavu.audioUrl && (
        <>
          <h3>Recorded audio</h3>
          <RecordedAudioPlayer src={adavu.audioUrl} label={adavu.audioLabel} onPlay={onPlayAudio} />
        </>
      )}
      <h3>Solkattu</h3>
      <BolCells bols={adavu.bols} active={-1} />
      <h3>Steps</h3>
      <ol className="ad-steps">
        {adavu.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <dl className="ad-facts">
        <div>
          <dt>Stance</dt>
          <dd>{fam.stance}</dd>
        </div>
        <div>
          <dt>Hands</dt>
          <dd>{fam.hands}</dd>
        </div>
        <div>
          <dt>Focus</dt>
          <dd>{adavu.focus}</dd>
        </div>
        <div>
          <dt>Suggested tempo</dt>
          <dd>
            {levelInfo[adavu.level].tempo[0]}-{levelInfo[adavu.level].tempo[1]} BPM
          </dd>
        </div>
      </dl>
      <div className="ad-actions">
        <Link to={`/practice?adavu=${adavu.id}`} className="btn">
          <IconPlay /> Practise this adavu
        </Link>
        <Link to={`/combination?add=${adavu.id}`} className="btn btn-ghost">
          <IconLayers /> Add to combination
        </Link>
      </div>
      {siblings.length > 0 && (
        <>
          <h3>Other variations</h3>
          <ul className="ad-siblings">
            {siblings.map((s) => (
              <li key={s.id}>
                <Link to={`/adavu?open=${s.id}`} replace>
                  {s.name}
                  <span>{s.bols.slice(0, 4).join(' ')} …</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
