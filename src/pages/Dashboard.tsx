import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCombos, useCurrentUser, useSessions } from '../lib/store';
import { comboCounts, computeStats, estimateSeconds, formatDuration, relativeDay } from '../lib/stats';
import { firstName, greeting } from '../lib/text';
import { adavuById, adavus, familyById } from '../data/adavus';
import { songs } from '../data/songs';
import { LevelBadge } from '../components/ui';
import { IconBook, IconClock, IconFlame, IconLayers, IconMusic, IconPlay, IconRight, IconSpark } from '../components/Icons';
import { KolamHalo } from '../components/Motifs';
import './Dashboard.css';

function GoalRing({ value, goal }: { value: number; goal: number }) {
  const pct = Math.min(1, goal ? value / goal : 0);
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="goal" role="img" aria-label={`${value} of ${goal} minutes practised today`}>
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} className="goal-track" />
        {pct > 0 && <circle cx="50" cy="50" r={r} className="goal-fill" strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 50 50)" />}
      </svg>
      <div className="goal-text">
        <strong>{value}</strong>
        <span>of {goal} min</span>
      </div>
    </div>
  );
}

function WeekChart({ week, goal }: { week: ReturnType<typeof computeStats>['week']; goal: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(goal, ...week.map((d) => d.minutes), 10);
  const goalY = 100 - (goal / max) * 100;
  return (
    <div className="week-chart">
      <div className="wc-plot">
        <div className="wc-goal" style={{ top: `${goalY}%` }}>
          <span>Daily goal {goal} min</span>
        </div>
        {week.map((d, i) => (
          <div
            key={d.label}
            className={`wc-col ${d.isToday ? 'today' : ''} ${d.isFuture ? 'future' : ''}`}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            tabIndex={0}
            aria-label={`${d.label}: ${d.minutes} minutes`}
          >
            <div className="wc-bar" style={{ height: `${(d.minutes / max) * 100}%` }} />
            {hover === i && (
              <div className="wc-tip" role="tooltip">
                <strong>{d.minutes} min</strong>
                <span>{new Date(d.date).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="wc-axis">
        {week.map((d) => (
          <span key={d.label} className={d.isToday ? 'today' : ''}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const user = useCurrentUser()!;
  const sessions = useSessions();
  const combos = useCombos();
  const loc = useLocation();
  const welcome = (loc.state as { welcome?: boolean } | null)?.welcome;
  const stats = useMemo(() => computeStats(sessions), [sessions]);

  const last = sessions[0];
  const lastCombo = last?.kind === 'combination' ? combos.find((c) => c.id === last.refId) ?? combos.find((c) => c.name === last.title) : undefined;
  const lastAdavu = last?.kind === 'adavu' ? adavuById(last.refId) : undefined;

  const [today] = useState(() => new Date());
  const dayIndex = Math.floor(today.getTime() / 86_400_000);
  const pool = adavus.filter((a) => a.level === user.level);
  const suggestion = pool[dayIndex % pool.length];
  const sFamily = familyById(suggestion.familyId);
  const song = songs[dayIndex % songs.length];

  let resume: { title: string; detail: string[]; to: string; kind: string; bols: string[] } | null = null;
  if (lastAdavu && last) {
    resume = {
      kind: 'Adavu',
      title: lastAdavu.name,
      detail: [`${last.bpm} BPM`, `${last.targetReps} rounds`, relativeDay(last.at)],
      to: `/practice?adavu=${lastAdavu.id}&bpm=${last.bpm}&reps=${last.targetReps}&kalam=${last.kalam}`,
      bols: lastAdavu.bols,
    };
  } else if (lastCombo && last) {
    resume = {
      kind: 'Combination',
      title: lastCombo.name,
      detail: [`${lastCombo.steps.length} steps`, `${lastCombo.bpm} BPM`, relativeDay(last.at)],
      to: `/combination?id=${lastCombo.id}&play=1`,
      bols: adavuById(lastCombo.steps[0]?.adavuId)?.bols ?? [],
    };
  } else if (combos[0]) {
    resume = {
      kind: 'Combination',
      title: combos[0].name,
      detail: [`${combos[0].steps.length} steps`, `${combos[0].bpm} BPM`, 'Saved'],
      to: `/combination?id=${combos[0].id}&play=1`,
      bols: adavuById(combos[0].steps[0]?.adavuId)?.bols ?? [],
    };
  }

  return (
    <div className="page dash">
      <section className="dash-hello">
        <div>
          <p className="dash-date">
            {today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1>
            {welcome ? 'Welcome to Natyam' : greeting(today)}, {firstName(user.name)}
          </h1>
          <p className="dash-lede">
            {stats.todayMinutes >= user.dailyGoal
              ? 'Today’s goal is met. Anything more is a gift to your art.'
              : stats.todayMinutes > 0
                ? `${user.dailyGoal - stats.todayMinutes} more minutes reach today’s goal.`
                : stats.streak > 0
                  ? `Keep your ${stats.streak}-day streak alive with one session today.`
                  : 'One short session today starts your streak.'}
          </p>
        </div>
        <GoalRing value={stats.todayMinutes} goal={user.dailyGoal} />
      </section>

      <section className="dash-top">
        <article className="resume">
          <KolamHalo className="resume-halo" />
          {resume ? (
            <>
              <p className="resume-kicker">Continue practice</p>
              <h2>{resume.title}</h2>
              <ul className="resume-meta">
                <li>{resume.kind}</li>
                {resume.detail.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <p className="resume-bols" aria-label="Solkattu">
                {resume.bols.slice(0, 8).map((b, i) => (
                  <span key={i}>{b}</span>
                ))}
              </p>
              <Link to={resume.to} className="btn btn-gold btn-lg">
                <IconPlay /> Resume
              </Link>
            </>
          ) : (
            <>
              <p className="resume-kicker">Your first session</p>
              <h2>Start with {pool[0].name}</h2>
              <p className="resume-copy">
                {user.level === 'Beginner'
                  ? 'Every dancer begins here. Eight counts, a steady aramandi, and the rhythm guiding each strike.'
                  : `${pool[0].summary} Start slow and let the rhythm set the pace.`}
              </p>
              <Link to={`/practice?adavu=${pool[0].id}`} className="btn btn-gold btn-lg">
                <IconPlay /> Start practising
              </Link>
            </>
          )}
        </article>

        <article className="week panel">
          <header className="week-head">
            <h2>This week</h2>
            <Link to="/profile" className="btn btn-quiet btn-sm">
              Full history
            </Link>
          </header>
          <div className="week-stats">
            <div>
              <IconClock />
              <strong>{stats.weekMinutes}</strong>
              <span>minutes practised</span>
            </div>
            <div className={stats.streak > 0 ? 'lit' : ''}>
              <IconFlame />
              <strong>{stats.streak}</strong>
              <span>day streak</span>
            </div>
            <div>
              <IconSpark />
              <strong>{stats.totalSessions}</strong>
              <span>sessions completed</span>
            </div>
          </div>
          <WeekChart week={stats.week} goal={user.dailyGoal} />
        </article>
      </section>

      <section className="gateway" aria-label="Modules">
        <Link to="/adavu" className="gw gw-adavu">
          <IconBook className="gw-icon" />
          <div>
            <h3>Adavu library</h3>
            <p>{adavus.length} adavus across three levels, each with solkattu, steps and a practice mode.</p>
          </div>
          <span className="gw-count">{adavus.length}</span>
          <IconRight className="gw-go" />
        </Link>
        <Link to="/combination" className="gw gw-combo">
          <IconLayers className="gw-icon" />
          <div>
            <h3>Combination builder</h3>
            <p>Arrange adavus into your own sequence, set repetitions, then practise it end to end.</p>
          </div>
          <span className="gw-count">{combos.length}</span>
          <IconRight className="gw-go" />
        </Link>
        <Link to="/songs" className="gw gw-songs">
          <IconMusic className="gw-icon" />
          <div>
            <h3>Song explorer</h3>
            <p>Compositions in Kannada, Tamil, Telugu and Sanskrit with word-by-word meanings.</p>
          </div>
          <span className="gw-count">{songs.length}</span>
          <IconRight className="gw-go" />
        </Link>
      </section>

      <section className="dash-lower">
        <article className="today panel">
          <h2>Adavu of the day</h2>
          <div className="today-body">
            <p className="tamil today-tamil">{sFamily.tamil}</p>
            <h3>{suggestion.name}</h3>
            <LevelBadge level={suggestion.level} />
            <p>{suggestion.summary}</p>
            <p className="today-bols">{suggestion.bols.join(' ')}</p>
          </div>
          <Link to={`/practice?adavu=${suggestion.id}`} className="btn btn-sm">
            <IconPlay /> Practise it
          </Link>
        </article>

        <article className="saved panel">
          <header className="week-head">
            <h2>Your combinations</h2>
            <Link to="/combination" className="btn btn-quiet btn-sm">
              Open builder
            </Link>
          </header>
          {combos.length === 0 ? (
            <div className="empty">
              <p>Combine adavus into your own sequence and save it here.</p>
              <Link to="/combination" className="btn btn-sm">
                Build a combination
              </Link>
            </div>
          ) : (
            <ul className="saved-list">
              {combos.slice(0, 4).map((c) => {
                const { total } = comboCounts(c);
                return (
                  <li key={c.id}>
                    <div>
                      <strong>{c.name}</strong>
                      <span>
                        {c.steps.length} steps, {c.loops}× through, about {formatDuration(estimateSeconds(total, c.bpm, c.kalam))}
                      </span>
                    </div>
                    <Link to={`/combination?id=${c.id}&play=1`} className="icon-btn play-dot" aria-label={`Practise ${c.name}`}>
                      <IconPlay />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </article>

        <article className="song-pick panel">
          <h2>From the song explorer</h2>
          <p className={`song-pick-line script-${song.language}`}>{song.sections[0]?.lines[0]?.original}</p>
          <h3>{song.title}</h3>
          <p className="song-pick-meta">
            {song.composer}, raga {song.raga}, {song.tala}
          </p>
          <p className="song-pick-sum">{song.summary}</p>
          <Link to={`/songs/${song.id}`} className="btn btn-ghost btn-sm">
            Read the meaning
          </Link>
        </article>
      </section>
    </div>
  );
}
