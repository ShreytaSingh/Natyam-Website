import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adavuById, adavus, families, levels } from '../data/adavus';
import {
  deleteCombo,
  saveCombo,
  uid,
  useCombos,
  useCurrentUser,
  type Combination,
  type ComboStep,
  type Kalam,
  type Level,
} from '../lib/store';
import { comboCounts, estimateSeconds, formatDuration, relativeDay } from '../lib/stats';
import { useToast } from '../lib/toast';
import { ConfirmButton, LevelBadge, Stepper } from '../components/ui';
import ComboPlayer from '../components/ComboPlayer';
import {
  IconCopy,
  IconDown,
  IconEdit,
  IconGrip,
  IconLayers,
  IconPlay,
  IconPlus,
  IconSave,
  IconSearch,
  IconTrash,
  IconUp,
} from '../components/Icons';
import './Combination.css';

interface Draft {
  id?: string;
  name: string;
  bpm: number;
  kalam: Kalam;
  loops: number;
  steps: ComboStep[];
}

const blank = (): Draft => ({
  name: '',
  bpm: 72,
  kalam: 1,
  loops: 2,
  steps: [],
});

const templates: {
  name: string;
  note: string;
  draft: Omit<Draft, 'steps'> & { steps: [string, number][] };
}[] = [
  {
    name: 'Foundation warm-up',
    note: 'Tatta, Natta and Mettu for the first ten minutes of class',
    draft: {
      name: 'Foundation warm-up',
      bpm: 64,
      kalam: 1,
      loops: 2,
      steps: [
        ['tatta-1', 4],
        ['tatta-2', 4],
        ['natta-1', 4],
        ['mettu-1', 4],
      ],
    },
  },
  {
    name: 'Jathi builder',
    note: 'Jumps and extensions closing with a teermanam',
    draft: {
      name: 'Jathi builder',
      bpm: 80,
      kalam: 1,
      loops: 2,
      steps: [
        ['kuditta-mettu-1', 4],
        ['kuditta-nattal-1', 4],
        ['visharu-1', 2],
        ['teermanam-1', 3],
      ],
    },
  },
  {
    name: 'Stamina circuit',
    note: 'Floor work and turns for advanced practice',
    draft: {
      name: 'Stamina circuit',
      bpm: 96,
      kalam: 1,
      loops: 3,
      steps: [
        ['mandi-1', 4],
        ['sutral-1', 2],
        ['sarikal-1', 4],
        ['teermanam-2', 1],
      ],
    },
  },
];

const toDraft = (c: Combination): Draft => ({
  id: c.id,
  name: c.name,
  bpm: c.bpm,
  kalam: c.kalam,
  loops: c.loops,
  steps: c.steps.map((s) => ({ ...s })),
});

function initState(params: URLSearchParams, combos: Combination[], key: string) {
  let draft = blank();
  let saved = blank();

  try {
    const raw = sessionStorage.getItem(key);

    if (raw) {
      const parsed = JSON.parse(raw) as { draft: Draft; saved: Draft };

      if (parsed?.draft?.steps) ({ draft, saved } = parsed);

      if (draft.id && !combos.some((c) => c.id === draft.id)) {
        draft = { ...draft, id: undefined };
        saved = blank();
      }
    }
  } catch {
    /* ignore corrupt drafts */
  }

  let play = false;
  let added: string | null = null;

  const c = combos.find((x) => x.id === params.get('id'));

  if (c) {
    draft = toDraft(c);
    saved = toDraft(c);
    play = !!params.get('play');
  }

  const add = params.get('add');

  if (add && adavuById(add)) {
    draft = {
      ...draft,
      steps: [...draft.steps, { uid: uid(), adavuId: add, reps: 4 }],
    };
    added = add;
  }

  return { draft, saved, play, added };
}

const sameDraft = (a: Draft, b: Draft) =>
  a.name === b.name &&
  a.bpm === b.bpm &&
  a.kalam === b.kalam &&
  a.loops === b.loops &&
  JSON.stringify(a.steps.map((s) => [s.adavuId, s.reps])) ===
    JSON.stringify(b.steps.map((s) => [s.adavuId, s.reps]));

export default function Combination() {
  const toast = useToast();
  const combos = useCombos();
  const [params, setParams] = useSearchParams();
  const user = useCurrentUser();

  const draftKey = `natyam.combo-draft.${user?.id ?? 'anon'}`;
  const [init] = useState(() => initState(params, combos, draftKey));

  const [draft, setDraft] = useState<Draft>(init.draft);
  const [saved, setSaved] = useState<Draft>(init.saved);

  // Separate practice state so the player does not depend on builder state.
  const [practiceCombo, setPracticeCombo] = useState<Draft | null>(
    init.play && init.draft.steps.length > 0 ? init.draft : null,
  );

  const [query, setQuery] = useState('');
  const [lvl, setLvl] = useState<Level | 'All'>('All');
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [nameError, setNameError] = useState('');

  const dragFrom = useRef<number | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const dirty = !sameDraft(draft, saved) && draft.steps.length > 0;

  useEffect(() => {
    if (init.added) {
      toast(`${adavuById(init.added)!.name} added to your combination`);
    }

    if (params.toString()) {
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sessionStorage.setItem(draftKey, JSON.stringify({ draft, saved }));
  }, [draft, saved, draftKey]);

  useEffect(() => {
    if (!dirty) return;

    const h = (e: BeforeUnloadEvent) => e.preventDefault();

    window.addEventListener('beforeunload', h);

    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const q = query.trim().toLowerCase();

  const palette = useMemo(
    () =>
      adavus.filter(
        (a) =>
          (lvl === 'All' || a.level === lvl) &&
          (!q || `${a.name} ${a.bols.join(' ')}`.toLowerCase().includes(q)),
      ),
    [lvl, q],
  );

  const update = (patch: Partial<Draft>) =>
    setDraft((d) => ({ ...d, ...patch }));

  const setSteps = (fn: (s: ComboStep[]) => ComboStep[]) =>
    setDraft((d) => ({ ...d, steps: fn(d.steps) }));

  const addStep = (adavuId: string, at?: number) =>
    setSteps((s) => {
      const n = [...s];
      n.splice(at ?? n.length, 0, {
        uid: uid(),
        adavuId,
        reps: 4,
      });
      return n;
    });

  const move = (from: number, to: number) =>
    setSteps((s) => {
      if (to < 0 || to >= s.length) return s;

      const n = [...s];
      const [x] = n.splice(from, 1);
      n.splice(to, 0, x);

      return n;
    });

  const onDropList = (e: DragEvent, at: number) => {
    e.preventDefault();
    setDragOver(null);

    const adavuId = e.dataTransfer.getData('text/x-adavu');

    if (adavuId) {
      addStep(adavuId, at);
    } else if (dragFrom.current !== null) {
      const from = dragFrom.current;
      move(from, from < at ? at - 1 : at);
    }

    dragFrom.current = null;
  };

  const confirmDiscard = () =>
    !dirty || window.confirm('Discard the unsaved changes to this combination?');

  const loadCombo = (id: string) => {
    if (draft.id !== id && !confirmDiscard()) return false;

    const c = combos.find((x) => x.id === id);
    if (!c) return false;

    if (draft.id === id) return true;

    setDraft(toDraft(c));
    setSaved(toDraft(c));

    window.scrollTo({ top: 0, behavior: 'smooth' });

    return true;
  };

  const newCombo = () => {
    if (!confirmDiscard()) return;

    setDraft(blank());
    setSaved(blank());
    setNameError('');

    nameRef.current?.focus();
  };

  const applyTemplate = (t: (typeof templates)[number]) => {
    if (!confirmDiscard()) return;

    const d: Draft = {
      ...t.draft,
      steps: t.draft.steps.map(([adavuId, reps]) => ({
        uid: uid(),
        adavuId,
        reps,
      })),
    };

    setDraft(d);
    setSaved(blank());
  };

  const save = () => {
    if (!draft.name.trim()) {
      setNameError('Name your combination to save it.');
      nameRef.current?.focus();
      return null;
    }

    if (!draft.steps.length) {
      toast('Add at least one adavu before saving.', 'info');
      return null;
    }

    const taken = combos.find(
      (c) =>
        c.name.trim().toLowerCase() === draft.name.trim().toLowerCase() &&
        c.id !== draft.id,
    );

    if (taken) {
      setNameError('You already have a combination with this name.');
      return null;
    }

    const c = saveCombo({ ...draft, name: draft.name.trim() });
    if (!c) return null;

    const d = { ...draft, id: c.id, name: c.name };

    setDraft(d);
    setSaved(d);
    setNameError('');

    toast(draft.id ? `Saved changes to "${c.name}"` : `Saved "${c.name}"`);

    return c;
  };

  const duplicate = (id: string) => {
    const c = combos.find((x) => x.id === id);
    if (!c) return;

    let name = `${c.name} (copy)`;
    let n = 2;

    while (combos.some((x) => x.name === name)) {
      name = `${c.name} (copy ${n++})`;
    }

    saveCombo({
      name,
      bpm: c.bpm,
      kalam: c.kalam,
      loops: c.loops,
      steps: c.steps.map((s) => ({ ...s, uid: uid() })),
    });

    toast(`Duplicated as "${name}"`);
  };

  const remove = (id: string) => {
    const c = combos.find((x) => x.id === id);

    deleteCombo(id);

    if (draft.id === id) {
      setDraft((d) => ({ ...d, id: undefined }));
      setSaved(blank());
    }

    toast(`Deleted "${c?.name}"`);
  };

  const counts = comboCounts(draft);
  const est = estimateSeconds(counts.total, draft.bpm, draft.kalam);

  return (
    <div className="page combo">
      <header className="page-head">
        <div>
          <p className="kicker">
            <span className="tamil">கோர்வை</span>
          </p>

          <h1>Combination builder</h1>

          <p className="lede">
            String adavus into your own sequence. Set how many times each step
            repeats and how many times the whole sequence loops, then practise
            your sequence.
          </p>
        </div>

        <button className="btn btn-ghost" onClick={newCombo}>
          <IconPlus /> New combination
        </button>
      </header>

      <div className="combo-grid">
        <aside className="palette panel" aria-label="Adavus to add">
          <h2>Adavus</h2>

          <label className="search">
            <IconSearch />
            <span className="sr-only">Search adavus</span>
            <input
              className="input"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <div className="pal-levels" role="group" aria-label="Filter by level">
            {(['All', ...levels] as const).map((l) => (
              <button
                key={l}
                className="chip"
                aria-pressed={lvl === l}
                onClick={() => setLvl(l)}
              >
                {l}
              </button>
            ))}
          </div>

          <ul className="pal-list">
            {families.map((f) => {
              const items = palette.filter((a) => a.familyId === f.id);

              if (!items.length) return null;

              return (
                <li key={f.id} className={`pal-fam lvl-${f.level}`}>
                  <span className="pal-fam-name">{f.name}</span>

                  <ul>
                    {items.map((a) => (
                      <li
                        key={a.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/x-adavu', a.id);
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                      >
                        <button
                          className="pal-item"
                          onClick={() => addStep(a.id)}
                          aria-label={`Add ${a.name}`}
                        >
                          <IconGrip className="pal-grip" />

                          <span className="pal-name">
                            {a.name}
                            <small>{a.bols.slice(0, 4).join(' ')}</small>
                          </span>

                          <IconPlus className="pal-plus" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}

            {!palette.length && (
              <li className="pal-none">No adavus match.</li>
            )}
          </ul>

          <p className="pal-hint">
            Click to add to the end, or drag into the sequence.
          </p>
        </aside>

        <section className="composer panel" aria-label="Your combination">
          <div className="comp-name">
            <label htmlFor="combo-name" className="sr-only">
              Combination name
            </label>

            <input
              id="combo-name"
              ref={nameRef}
              value={draft.name}
              maxLength={60}
              onChange={(e) => {
                update({ name: e.target.value });
                setNameError('');
              }}
              placeholder="Name your combination"
              aria-invalid={!!nameError}
            />

            <IconEdit className="comp-name-ic" />

            {nameError && <p className="field-error">{nameError}</p>}

            <p className="comp-state">
              {draft.id
                ? dirty
                  ? 'Unsaved changes'
                  : 'Saved'
                : draft.steps.length
                  ? 'Not saved yet'
                  : 'New combination'}
            </p>
          </div>

          <div className="comp-settings">
            <div className="cs-col">
              <div>
                <span className="cs-label">Repeat the whole sequence</span>

                <div className="loops">
                  <Stepper
                    value={draft.loops}
                    onChange={(loops) => update({ loops })}
                    min={1}
                    max={10}
                    label="sequence repetitions"
                    suffix="×"
                  />

                  <span>
                    {draft.loops === 1
                      ? 'once through'
                      : `${draft.loops} times through`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <ol
            className={`steps ${dragOver !== null ? 'is-dragging' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              if (!draft.steps.length) setDragOver(0);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setDragOver(null);
              }
            }}
            onDrop={(e) => onDropList(e, dragOver ?? draft.steps.length)}
            aria-label="Sequence"
          >
            {draft.steps.length === 0 && (
              <li className={`steps-empty ${dragOver === 0 ? 'over' : ''}`}>
                <IconLayers />
                <strong>Your sequence is empty</strong>
                <span>
                  Add adavus from the list, or start from a template.
                </span>

                <div className="tpl-row">
                  {templates.map((t) => (
                    <button
                      key={t.name}
                      className="tpl"
                      onClick={() => applyTemplate(t)}
                    >
                      <strong>{t.name}</strong>
                      <small>{t.note}</small>
                    </button>
                  ))}
                </div>
              </li>
            )}

            {draft.steps.map((s, i) => {
              const a = adavuById(s.adavuId);
              if (!a) return null;

              return (
                <li
                  key={s.uid}
                  className={`step lvl-${a.level} ${
                    dragOver === i ? 'drop-before' : ''
                  } ${
                    dragOver === draft.steps.length &&
                    i === draft.steps.length - 1
                      ? 'drop-after'
                      : ''
                  }`}
                  draggable
                  onDragStart={(e) => {
                    dragFrom.current = i;
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', s.uid);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    const r = e.currentTarget.getBoundingClientRect();

                    setDragOver(
                      e.clientY < r.top + r.height / 2 ? i : i + 1,
                    );
                  }}
                  onDragEnd={() => {
                    dragFrom.current = null;
                    setDragOver(null);
                  }}
                >
                  <span className="step-grip" aria-hidden>
                    <IconGrip />
                  </span>

                  <span className="step-n">{i + 1}</span>

                  <div className="step-body">
                    <strong>{a.name}</strong>
                    <span>
                      {a.bols.slice(0, 8).join(' ')}
                      {a.bols.length > 8 && ' …'}
                    </span>
                  </div>

                  <div className="step-reps">
                    <Stepper
                      value={s.reps}
                      onChange={(reps) =>
                        setSteps((st) =>
                          st.map((x) =>
                            x.uid === s.uid ? { ...x, reps } : x,
                          ),
                        )
                      }
                      min={1}
                      max={16}
                      label={`repetitions of ${a.name}`}
                      suffix="×"
                    />
                  </div>

                  <div className="step-tools">
                    <button
                      className="icon-btn"
                      onClick={() => move(i, i - 1)}
                      disabled={i === 0}
                      aria-label="Move up"
                    >
                      <IconUp />
                    </button>

                    <button
                      className="icon-btn"
                      onClick={() => move(i, i + 1)}
                      disabled={i === draft.steps.length - 1}
                      aria-label="Move down"
                    >
                      <IconDown />
                    </button>

                    <button
                      className="icon-btn"
                      onClick={() =>
                        setSteps((st) => [
                          ...st.slice(0, i + 1),
                          { ...s, uid: uid() },
                          ...st.slice(i + 1),
                        ])
                      }
                      aria-label="Duplicate step"
                    >
                      <IconCopy />
                    </button>

                    <button
                      className="icon-btn danger"
                      onClick={() =>
                        setSteps((st) =>
                          st.filter((x) => x.uid !== s.uid),
                        )
                      }
                      aria-label={`Remove ${a.name}`}
                    >
                      <IconTrash />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>

          <footer className="comp-foot">
            <dl className="comp-sum">
              <div>
                <dt>Steps</dt>
                <dd>{draft.steps.length}</dd>
              </div>

              <div>
                <dt>Counts per loop</dt>
                <dd>{counts.perLoop}</dd>
              </div>

              <div>
                <dt>Total counts</dt>
                <dd>{counts.total}</dd>
              </div>

              <div>
                <dt>Duration</dt>
                <dd>
                  {draft.steps.length ? formatDuration(est) : 'None yet'}
                </dd>
              </div>
            </dl>

            <div className="comp-actions">
              <button
                className="btn btn-ghost"
                onClick={save}
                disabled={!draft.steps.length || (!!draft.id && !dirty)}
              >
                <IconSave />
                {draft.id ? 'Save changes' : 'Save combination'}
              </button>

              <button
                className="btn"
                onClick={() => {
                  if (draft.steps.length > 0) {
                    setPracticeCombo({
                      ...draft,
                      steps: draft.steps.map((step) => ({ ...step })),
                    });
                  }
                }}
                disabled={!draft.steps.length}
              >
                <IconPlay /> Practise
              </button>
            </div>
          </footer>
        </section>
      </div>

      <section className="saved-combos" aria-labelledby="saved-h">
        <header className="sc-head">
          <h2 id="saved-h">Saved combinations</h2>
          <span>{combos.length}</span>
        </header>

        {combos.length === 0 ? (
          <div className="empty">
            <p>Saved combinations appear here and on your profile.</p>
          </div>
        ) : (
          <ul className="sc-list">
            {combos.map((c) => {
              const { total } = comboCounts(c);

              const lv =
                levels[
                  Math.max(
                    0,
                    ...c.steps.map((s) =>
                      levels.indexOf(
                        adavuById(s.adavuId)?.level ?? 'Beginner',
                      ),
                    ),
                  )
                ];

              return (
                <li
                  key={c.id}
                  className={`sc ${draft.id === c.id ? 'is-open' : ''}`}
                >
                  <div className="sc-top">
                    <h3>{c.name}</h3>
                    <LevelBadge level={lv} />
                  </div>

                  <ol className="sc-steps">
                    {c.steps.map((s) => (
                      <li key={s.uid}>
                        {adavuById(s.adavuId)?.name} <b>×{s.reps}</b>
                      </li>
                    ))}
                  </ol>

                  <p className="sc-meta">
                    {c.loops}× through. About{' '}
                    {formatDuration(
                      estimateSeconds(total, c.bpm, c.kalam),
                    )}
                    . Edited {relativeDay(c.updatedAt).toLowerCase()}.
                  </p>

                  <div className="sc-actions">
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        if (loadCombo(c.id)) {
                          setPracticeCombo(toDraft(c));
                        }
                      }}
                    >
                      <IconPlay /> Practise
                    </button>

                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => loadCombo(c.id)}
                      disabled={draft.id === c.id}
                    >
                      <IconEdit />
                      {draft.id === c.id ? 'Editing' : 'Edit'}
                    </button>

                    <button
                      className="icon-btn"
                      onClick={() => duplicate(c.id)}
                      aria-label={`Duplicate ${c.name}`}
                      title="Duplicate"
                    >
                      <IconCopy />
                    </button>

                    <ConfirmButton
                      className="icon-btn danger"
                      onConfirm={() => remove(c.id)}
                      confirmLabel="Delete?"
                      title="Delete"
                    >
                      <IconTrash />
                    </ConfirmButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {practiceCombo && practiceCombo.steps.length > 0 && (
        <ComboPlayer
          key={practiceCombo.id ?? 'current-combination'}
          combo={practiceCombo}
          onClose={() => setPracticeCombo(null)}
        />
      )}
    </div>
  );
}