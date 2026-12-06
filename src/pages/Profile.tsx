import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AuthError,
  changePassword,
  deleteSession,
  logout,
  updateProfile,
  useCombos,
  useCurrentUser,
  useSessions,
  type Level,
  type PracticeSession,
} from '../lib/store';
import { comboCounts, computeStats, estimateSeconds, formatDuration, heatmap } from '../lib/stats';
import { initials } from '../lib/text';
import { kalamInfo } from '../lib/tempo';
import { useToast } from '../lib/toast';
import { bharatanatyamStyles, levelInfo, levels } from '../data/adavus';
import { ConfirmButton, LevelBadge, Modal } from '../components/ui';
import { IconCheck, IconEdit, IconLogout, IconPlay, IconTrash } from '../components/Icons';
import './Profile.css';

function Heatmap({ sessions, goal }: { sessions: PracticeSession[]; goal: number }) {
  const cols = useMemo(() => heatmap(sessions, 26), [sessions]);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const step = (m: number) => (m === 0 ? 0 : m < goal * 0.5 ? 1 : m < goal ? 2 : m < goal * 2 ? 3 : 4);
  const months: { i: number; label: string }[] = [];
  cols.forEach((c, i) => {
    const d = new Date(c[0].date);
    if (i === 0 || d.getDate() <= 7) months.push({ i, label: d.toLocaleDateString(undefined, { month: 'short' }) });
  });
  return (
    <div className="heat" onMouseLeave={() => setTip(null)}>
      <div className="heat-months" style={{ gridTemplateColumns: `repeat(${cols.length}, var(--cell))` }} aria-hidden>
        {months.map((m) => (
          <span key={m.i} style={{ gridColumn: m.i + 1 }}>
            {m.label}
          </span>
        ))}
      </div>
      <div className="heat-body">
        <div className="heat-days" aria-hidden>
          <span>Mon</span>
          <span />
          <span>Wed</span>
          <span />
          <span>Fri</span>
          <span />
          <span>Sun</span>
        </div>
        <div className="heat-grid" style={{ gridTemplateColumns: `repeat(${cols.length}, var(--cell))` }} role="img" aria-label="Practice minutes per day for the last 26 weeks">
          {cols.map((c, ci) =>
            c.map((d, di) => (
              <span
                key={`${ci}-${di}`}
                className={`hc s${step(d.minutes)} ${d.future ? 'future' : ''}`}
                style={{ gridColumn: ci + 1, gridRow: di + 1 }}
                onMouseEnter={(e) => {
                  if (d.future) return;
                  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  const host = (e.currentTarget.closest('.heat') as HTMLElement).getBoundingClientRect();
                  setTip({
                    x: r.left - host.left + r.width / 2,
                    y: r.top - host.top,
                    text: `${d.minutes ? `${d.minutes} min` : 'No practice'}, ${new Date(d.date).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}`,
                  });
                }}
              />
            )),
          )}
        </div>
      </div>
      <div className="heat-legend">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((s) => (
          <i key={s} className={`hc s${s}`} />
        ))}
        <span>More</span>
        <small>Darker squares mean more minutes relative to your {goal}-minute daily goal</small>
      </div>
      {tip && (
        <div className="heat-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
          {tip.text}
        </div>
      )}
    </div>
  );
}

function EditProfile({ onDone }: { onDone: () => void }) {
  const user = useCurrentUser()!;
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [level, setLevel] = useState<Level>(user.level);
  const [style, setStyle] = useState(user.style);
  const [goal, setGoal] = useState(user.dailyGoal);
  const [cur, setCur] = useState('');
  const [pw, setPw] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Enter your name (at least 2 letters).';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) errs.email = 'Enter an email like name@example.com.';
    if (pw && pw.length < 8) errs.pw = 'Use at least 8 characters.';
    if (pw && !cur) errs.current = 'Enter your current password to change it.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      if (pw) await changePassword(cur, pw);
      await updateProfile({ name: name.trim(), email, level, style, dailyGoal: goal });
      toast(pw ? 'Profile and password updated' : 'Profile updated');
      onDone();
    } catch (err) {
      if (err instanceof AuthError) {
        setErrors({ [err.field ?? 'form']: err.message });
      } else {
        setErrors({ form: 'Unable to update profile. Please try again.' });
      }
    }
  };

  return (
    <form className="edit-form" onSubmit={submit} noValidate>
      <h2>Edit profile</h2>
      <label className="field">
        <span>Full name</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
        {errors.name && <small className="field-error">{errors.name}</small>}
      </label>
      <label className="field">
        <span>Email</span>
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
        {errors.email && <small className="field-error">{errors.email}</small>}
      </label>
      <div className="field">
        <span>Level</span>
        <div className="seg" role="group" aria-label="Level">
          {levels.map((l) => (
            <button type="button" key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>
              {l}
            </button>
          ))}
        </div>
        <small className="field-hint">{levelInfo[level].blurb}</small>
      </div>
      <div className="edit-row">
        <label className="field">
          <span>Bani (style)</span>
          <select className="input" value={style} onChange={(e) => setStyle(e.target.value)}>
            {bharatanatyamStyles.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Daily goal</span>
          <select className="input" value={goal} onChange={(e) => setGoal(Number(e.target.value))}>
            {[10, 15, 20, 30, 45, 60].map((g) => (
              <option key={g} value={g}>
                {g} minutes
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="pw-change">
        <legend>Change password (optional)</legend>
        <div className="edit-row">
          <label className="field">
            <span>Current password</span>
            <input className="input" type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" aria-invalid={!!errors.current} />
            {errors.current && <small className="field-error">{errors.current}</small>}
          </label>
          <label className="field">
            <span>New password</span>
            <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" aria-invalid={!!errors.pw} />
            {errors.pw && <small className="field-error">{errors.pw}</small>}
          </label>
        </div>
      </fieldset>
      {errors.form && <p className="field-error">{errors.form}</p>}
      <div className="edit-actions">
        <button type="button" className="btn btn-quiet" onClick={onDone}>
          Cancel
        </button>
        <button className="btn">
          <IconCheck /> Save profile
        </button>
      </div>
    </form>
  );
}

export default function Profile() {
  const user = useCurrentUser()!;
  const sessions = useSessions();
  const combos = useCombos();
  const navigate = useNavigate();
  const toast = useToast();
  const stats = useMemo(() => computeStats(sessions), [sessions]);
  const [editing, setEditing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'adavu' | 'combination'>('all');
  const [limit, setLimit] = useState(12);

  const list = sessions.filter((s) => filter === 'all' || s.kind === filter);
  const shown = list.slice(0, limit);

  const againLink = (s: PracticeSession) => {
    if (s.kind === 'adavu') return `/practice?adavu=${s.refId}&bpm=${s.bpm}&reps=${s.targetReps}&kalam=${s.kalam}`;
    const c = combos.find((x) => x.id === s.refId) ?? combos.find((x) => x.name === s.title);
    return c ? `/combination?id=${c.id}&play=1` : null;
  };

  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className="page profile">
      <section className="id-card">
        <div className="id-avatar" aria-hidden>
          {initials(user.name)}
        </div>
        <div className="id-main">
          <h1>{user.name}</h1>
          <p className="id-email">{user.email}</p>
          <ul className="id-facts">
            <li>
              <LevelBadge level={user.level} />
            </li>
            <li>{user.style} bani</li>
            <li>{user.dailyGoal}-minute daily goal</li>
            <li>Dancing with Natyam since {memberSince}</li>
          </ul>
        </div>
        <div className="id-actions">
          <button className="btn btn-ghost" onClick={() => setEditing(true)}>
            <IconEdit /> Edit profile
          </button>
          <button
            className="btn btn-quiet"
            onClick={async () => {
              try {
                await logout();
                navigate('/login', { replace: true });
              } catch (error) {
                console.error('Logout failed:', error);
                toast('Unable to log out. Please try again.');
              }
            }}
          >
            <IconLogout /> Log out
          </button>
        </div>
      </section>

      <section className="pstats" aria-label="Practice statistics">
        <div className="ps ps-hero">
          <span>Total practice</span>
          <strong>{formatDuration(stats.totalMinutes * 60)}</strong>
          <em>across {stats.activeDays} days</em>
        </div>
        <div className="ps">
          <span>Current streak</span>
          <strong>{stats.streak}</strong>
          <em>{stats.streak === 1 ? 'day' : 'days'}</em>
        </div>
        <div className="ps">
          <span>Best streak</span>
          <strong>{stats.bestStreak}</strong>
          <em>days</em>
        </div>
        <div className="ps">
          <span>Sessions completed</span>
          <strong>{stats.totalSessions}</strong>
          <em>{stats.weekSessions} this week</em>
        </div>
        <div className="ps">
          <span>This week</span>
          <strong>{stats.weekMinutes}</strong>
          <em>minutes</em>
        </div>
        <div className="ps ps-fav">
          <span>Most practised</span>
          <strong>{stats.favourite?.title ?? 'None yet'}</strong>
          <em>{stats.favourite ? `${stats.favourite.count} sessions` : 'Nothing yet'}</em>
        </div>
      </section>

      <section className="panel heat-panel">
        <h2>Consistency</h2>
        <Heatmap sessions={sessions} goal={user.dailyGoal} />
      </section>

      <section className="history" aria-labelledby="hist-h">
        <header className="sec-head">
          <h2 id="hist-h">Practice history</h2>
          <div className="seg" role="group" aria-label="Filter history">
            <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
              All <span className="count">{sessions.length}</span>
            </button>
            <button aria-pressed={filter === 'adavu'} onClick={() => setFilter('adavu')}>
              Adavus
            </button>
            <button aria-pressed={filter === 'combination'} onClick={() => setFilter('combination')}>
              Combinations
            </button>
          </div>
        </header>
        {list.length === 0 ? (
          <div className="empty">
            <h3>No sessions yet</h3>
            <p>Finish a practice session and it will be logged here with its tempo, rounds and time.</p>
            <Link to="/practice" className="btn btn-sm">
              Start practising
            </Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="htable">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Practised</th>
                  <th scope="col">Tempo</th>
                  <th scope="col">Rounds</th>
                  <th scope="col">Time</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((s) => {
                  const link = againLink(s);
                  const d = new Date(s.at);
                  return (
                    <tr key={s.id}>
                      <td className="h-date">
                        <strong>{d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</strong>
                        <span>{d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
                      </td>
                      <td>
                        <strong className="h-title">{s.title}</strong>
                        <span className="h-kind">
                          {s.kind === 'adavu' ? 'Adavu' : 'Combination'} <LevelBadge level={s.level} />
                        </span>
                      </td>
                      <td>
                        {s.bpm} BPM
                        <span className="h-sub">{kalamInfo[s.kalam - 1].short} speed</span>
                      </td>
                      <td>
                        <span className={`h-status ${s.completed ? 'ok' : ''}`}>
                          {s.reps}/{s.targetReps}
                        </span>
                        <span className="h-sub">{s.completed ? 'Completed' : 'Ended early'}</span>
                      </td>
                      <td>{formatDuration(s.durationSec)}</td>
                      <td className="h-actions">
                        {link && (
                          <Link to={link} className="icon-btn" aria-label={`Practise ${s.title} again`} title="Practise again">
                            <IconPlay />
                          </Link>
                        )}
                        <ConfirmButton
                          className="icon-btn danger"
                          confirmLabel="Delete?"
                          title="Delete this entry"
                          onConfirm={() => {
                            deleteSession(s.id);
                            toast('Session removed from history');
                          }}
                        >
                          <IconTrash />
                        </ConfirmButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {list.length > limit && (
              <button className="btn btn-ghost btn-sm more" onClick={() => setLimit((l) => l + 20)}>
                Show more ({list.length - limit} older)
              </button>
            )}
          </div>
        )}
      </section>

      <section className="pcombos" aria-labelledby="pc-h">
        <header className="sec-head">
          <h2 id="pc-h">Saved combinations</h2>
          <Link to="/combination" className="btn btn-ghost btn-sm">
            Open builder
          </Link>
        </header>
        {combos.length === 0 ? (
          <div className="empty">
            <p>Build a combination and save it to see it here.</p>
          </div>
        ) : (
          <ul className="pc-list">
            {combos.map((c) => {
              const { total } = comboCounts(c);
              return (
                <li key={c.id}>
                  <div>
                    <h3>{c.name}</h3>
                    <p>
                      {c.steps.length} steps, {c.bpm} BPM, {c.loops}× through, about {formatDuration(estimateSeconds(total, c.bpm, c.kalam))}
                    </p>
                  </div>
                  <Link to={`/combination?id=${c.id}&play=1`} className="btn btn-sm">
                    <IconPlay /> Practise this combination
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit profile">
        <EditProfile onDone={() => setEditing(false)} />
      </Modal>
    </div>
  );
}
