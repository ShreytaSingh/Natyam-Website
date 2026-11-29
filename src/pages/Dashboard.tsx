import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '../lib/store';
import { firstName, greeting } from '../lib/text';
import { adavus, families, familyById, levelInfo, levels } from '../data/adavus';
import { LevelBadge } from '../components/ui';
import { IconBook, IconLayers, IconMetronome, IconMusic, IconRight } from '../components/Icons';
import { KolamHalo } from '../components/Motifs';
import './Dashboard.css';

const upcoming = [
  { icon: IconMetronome, title: 'Practice studio', text: 'Live solkattu rhythm at 60 to 120 BPM, repetition counting and a practice log.' },
  { icon: IconLayers, title: 'Combination builder', text: 'Arrange adavus into your own named sequences with repetitions for each step.' },
  { icon: IconMusic, title: 'Song explorer', text: 'Classical songs with word-by-word and line-by-line meanings for abhinaya.' },
];

export default function Dashboard() {
  const user = useCurrentUser()!;
  const [today] = useState(() => new Date());
  const dayIndex = Math.floor(today.getTime() / 86_400_000);
  const pool = adavus.filter((a) => a.level === user.level);
  const suggestion = pool[dayIndex % pool.length];
  const sFamily = familyById(suggestion.familyId);
  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className="page dash">
      <section className="dash-hello">
        <div>
          <p className="dash-date">{today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>
            {greeting(today)}, {firstName(user.name)}
          </h1>
          <p className="dash-lede">Start with an adavu from your level, then explore the rest of the library.</p>
        </div>
      </section>

      <section className="dash-top">
        <article className="resume">
          <KolamHalo className="resume-halo" />
          <p className="resume-kicker">Adavu of the day for {user.level.toLowerCase()} dancers</p>
          <h2>{suggestion.name}</h2>
          <ul className="resume-meta">
            <li className="tamil">{sFamily.tamil}</li>
            <li>{sFamily.meaning}</li>
            <li>{suggestion.bols.length} counts</li>
          </ul>
          <p className="resume-bols" aria-label="Solkattu">
            {suggestion.bols.slice(0, 8).map((b, i) => (
              <span key={i}>{b}</span>
            ))}
          </p>
          <Link to={`/adavu?open=${suggestion.id}`} className="btn btn-gold btn-lg">
            See the steps <IconRight />
          </Link>
        </article>

        <article className="panel profile-card">
          <h2>Your profile</h2>
          <dl className="pc-facts">
            <div>
              <dt>Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Level</dt>
              <dd>
                <LevelBadge level={user.level} />
              </dd>
            </div>
            <div>
              <dt>Bani (style)</dt>
              <dd>{user.style}</dd>
            </div>
            <div>
              <dt>Daily goal</dt>
              <dd>{user.dailyGoal} minutes</dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{memberSince}</dd>
            </div>
          </dl>
        </article>
      </section>

      <section className="gateway" aria-label="Browse by level">
        {levels.map((l) => {
          const fams = families.filter((f) => f.level === l);
          return (
            <Link key={l} to={`/adavu?level=${l}`} className={`gw lvl-${l}`}>
              <IconBook className="gw-icon" />
              <div>
                <h3>{l}</h3>
                <p>{fams.map((f) => f.name.replace(' Adavu', '')).join(', ')}. {levelInfo[l].blurb}</p>
              </div>
              <span className="gw-count">{adavus.filter((a) => a.level === l).length}</span>
              <IconRight className="gw-go" />
            </Link>
          );
        })}
      </section>

      <section className="roadmap" aria-labelledby="roadmap-h">
        <h2 id="roadmap-h">Coming in the next phases</h2>
        <ul>
          {upcoming.map((u) => (
            <li key={u.title}>
              <u.icon />
              <div>
                <strong>{u.title}</strong>
                <span>{u.text}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
