import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Mandala from '../components/Mandala';
import { Brand, ZariBorder } from '../components/Shell';
import { IconRight } from '../components/Icons';
import { KolamRule, LotusMark } from '../components/Motifs';
import { loginDemo } from '../lib/store';
import { adavuById, adavus, adiTalaKriya } from '../data/adavus';
import './Landing.css';

const demo = adavuById('tatta-1')!;
const km = adavuById('kuditta-mettu-1')!;
const emptySeed = () => ({ sessions: [], combos: [] });

function KriyaGlyph({ kriya }: { kriya: string }) {
  if (kriya === 'Clap') return <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="currentColor" /></svg>;
  if (kriya === 'Wave')
    return (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M7 12h10" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  const n = kriya.startsWith('Little') ? 1 : kriya.startsWith('Ring') ? 2 : 3;
  return (
    <svg viewBox="0 0 24 24">
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={12 + (i - (n - 1) / 2) * 7.5} cy="12" r="3.2" fill="currentColor" />
      ))}
    </svg>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const [active, setActive] = useState(-1);
  const [tick, setTick] = useState(0);

  // Phase 1: count through the cycle one syllable per tap (audio arrives in phase 2)
  const step = () => {
    setActive((a) => (a + 1) % demo.bols.length);
    setTick((t) => t + 1);
  };

  const tryDemo = async () => {
    await loginDemo(emptySeed);
    navigate('/dashboard');
  };

  return (
    <div className="landing">
      <header className="land-top">
        <Brand to="/" />
        <nav>
          <Link to="/login" className="btn btn-quiet">
            Log in
          </Link>
          <Link to="/signup" className="btn btn-sm">
            Create account
          </Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="hero-tamil tamil">நாட்டியம்</p>
          <h1>
            <span className="hero-word">Natyam</span>
            <span className="hero-sub">The digital world of dance</span>
          </h1>
          <p className="hero-lede">
            A practice companion for Bharatanatyam students. Explore the adavus you learn in class, level by level, with
            their solkattu, steps, stance and hand positions in one place.
          </p>
          <div className="hero-cta">
            <Link to="/signup" className="btn btn-lg">
              Create your account
            </Link>
            <button className="btn btn-ghost btn-lg" onClick={tryDemo}>
              Explore as a demo dancer
            </button>
          </div>
          <p className="hero-note">Preserving tradition. Practising with technology.</p>
        </div>

        <figure className="hero-stage">
          <Mandala
            theme="day"
            bols={demo.bols}
            active={active}
            tick={tick}
            progress={active < 0 ? 0 : (active + 1) / demo.bols.length}
            centerTop="Tatta Adavu 1"
            centerMain={active >= 0 ? demo.bols[active] : 'Tai'}
            centerSub={active >= 0 ? `${active + 1}: ${adiTalaKriya[active]}` : 'Adi tala'}
            onClick={step}
            label="Count the next syllable of Tatta Adavu 1"
          />
          <figcaption>
            <button className="hero-play" onClick={step}>
              Tap the lotus to count through the cycle
            </button>
            <span>Each petal is one syllable. The red dot marks samam, the first beat.</span>
          </figcaption>
        </figure>
      </section>

      <ZariBorder />

      <section className="modules">
        <div className="modules-head">
          <h2>Built for practice between classes</h2>
          <KolamRule width={180} className="rule" />
        </div>

        <article className="mod mod-practice">
          <div className="mod-copy">
            <h3>The adavu library</h3>
            <p>
              {adavus.length} adavus in ten families, from Tatta to Teermanam, sorted by level. Each one shows its
              solkattu syllables, step-by-step cues, stance, hand positions and the focus for practice.
            </p>
            <ul className="mod-levels">
              <li className="lvl-Beginner">
                <strong>Beginner</strong> Tatta, Natta, Mettu
              </li>
              <li className="lvl-Intermediate">
                <strong>Intermediate</strong> Kuditta Mettu, Visharu, Kuditta Nattal, Sarikal
              </li>
              <li className="lvl-Advanced">
                <strong>Advanced</strong> Mandi, Sutral, Teermanam
              </li>
            </ul>
            <Link to="/signup" className="btn btn-gold mod-cta">
              Create an account to explore <IconRight />
            </Link>
          </div>
          <div className="mod-visual" aria-hidden>
            <Mandala bols={km.bols} active={2} tick={0} progress={0.3} centerTop="Kuditta Mettu 1" centerMain="Tai" centerSub="3: Ring finger" className="mod-mandala" />
          </div>
        </article>

        <article className="mod mod-combo">
          <span className="mod-soon">Next phase</span>
          <div className="mod-copy">
            <h3>Practice with live rhythm</h3>
            <p>
              A practice studio that plays the solkattu at a tempo you choose between 60 and 120 BPM, counts your
              repetitions and records each session.
            </p>
          </div>
        </article>

        <article className="mod mod-songs">
          <span className="mod-soon">Next phase</span>
          <div className="mod-copy">
            <h3>Combinations and songs</h3>
            <p>
              Build your own sequences of adavus, and study classical songs in Kannada, Tamil, Telugu and Sanskrit with
              word-by-word and line-by-line meanings.
            </p>
          </div>
          <div className="gloss-visual" aria-label="Example gloss">
            <p className="script-Kannada">ಭಾಗ್ಯದ ಲಕ್ಷ್ಮೀ ಬಾರಮ್ಮ</p>
            <div className="gloss-row">
              <span>
                <b>bhāgyada</b>
                <i>of fortune</i>
              </span>
              <span>
                <b>lakṣmī</b>
                <i>Goddess Lakshmi</i>
              </span>
              <span>
                <b>bārammā</b>
                <i>please come, mother</i>
              </span>
            </div>
          </div>
        </article>
      </section>

      <section className="tala">
        <div className="tala-head">
          <h2>Adi tala, the eight-count cycle</h2>
          <p>Most adavus are taught in Adi tala. Natyam counts it with you, so your feet and your hands agree.</p>
        </div>
        <ol className="tala-row">
          {demo.bols.map((b, i) => (
            <li key={i} className={i === 0 || i === 4 || i === 6 ? 'is-clap' : ''}>
              <span className="tala-bol">{b}</span>
              <span className="tala-glyph" aria-hidden>
                <KriyaGlyph kriya={adiTalaKriya[i]} />
              </span>
              <span className="tala-kriya">{adiTalaKriya[i]}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="closing">
        <LotusMark size={48} className="closing-mark" />
        <h2>Begin with your first adavu tonight</h2>
        <div className="hero-cta">
          <Link to="/signup" className="btn btn-gold btn-lg">
            Create your account
          </Link>
          <Link to="/login" className="btn btn-quiet btn-lg closing-login">
            I already have one
          </Link>
        </div>
      </section>

      <footer className="land-foot">
        <p>Natyam, a Software Engineering Lab project by Shreyta Singh (Reg. No. 2612191017).</p>
      </footer>
    </div>
  );
}
