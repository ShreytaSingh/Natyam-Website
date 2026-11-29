import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Mandala from '../components/Mandala';
import { Brand, ZariBorder } from '../components/Shell';
import { IconPause, IconPlay } from '../components/Icons';
import { KolamRule, LotusMark } from '../components/Motifs';
import { engine, patternSource } from '../lib/audio';
import { loginDemo } from '../lib/store';
import { demoSeed } from '../lib/stats';
import { adavuById, adiTalaKriya } from '../data/adavus';
import './Landing.css';

const demo = adavuById('tatta-1')!;
const km = adavuById('kuditta-mettu-1')!;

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
  const [playing, setPlaying] = useState(false);
  const [rep, setRep] = useState(0);

  useEffect(() => () => engine.stop(), []);

  const toggle = () => {
    if (playing) {
      engine.stop();
      setPlaying(false);
      setActive(-1);
      return;
    }
    engine.bpm = 84;
    engine.kalam = 1;
    setPlaying(true);
    engine.start(
      patternSource(demo.bols, 4, 1, (r, i) => ({ r, i })),
      (ev) => {
        const m = ev.meta as { r: number; i: number };
        setActive(m.i);
        setRep(m.r);
        setTick((t) => t + 1);
      },
      () => {
        setPlaying(false);
        setActive(-1);
      },
    );
  };

  const tryDemo = async () => {
    engine.stop();
    await loginDemo(demoSeed);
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
            Practise Bharatanatyam adavus to live solkattu, compose your own sequences, and understand every line of the
            songs you dance to.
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
            playing={playing}
            progress={playing ? (rep * demo.bols.length + active + 1) / (demo.bols.length * 4) : 0}
            centerTop={playing ? `Round ${rep + 1} of 4` : 'Tatta Adavu 1'}
            centerMain={playing && active >= 0 ? demo.bols[active] : 'Tai'}
            centerSub={playing && active >= 0 ? adiTalaKriya[active] : '84 BPM'}
            onClick={toggle}
            label={playing ? 'Stop the rhythm' : 'Play Tatta Adavu 1 at 84 beats per minute'}
          />
          <figcaption>
            <button className="hero-play" onClick={toggle}>
              {playing ? <IconPause /> : <IconPlay />}
              {playing ? 'Stop' : 'Tap the lotus to hear the rhythm'}
            </button>
            <span>Each petal is one syllable. The red dot marks samam, the first beat.</span>
          </figcaption>
        </figure>
      </section>

      <ZariBorder />

      <section className="modules">
        <div className="modules-head">
          <h2>Everything you need between classes</h2>
          <KolamRule width={180} className="rule" />
        </div>

        <article className="mod mod-practice">
          <div className="mod-copy">
            <h3>Adavu practice with live rhythm</h3>
            <p>
              Twenty-five adavus from Tatta to Teermanam, sorted by level. Set the tempo anywhere from 60 to 120 BPM,
              choose how many rounds, and practise to synthesised mridangam strokes and ghungroo on every samam.
            </p>
            <ul className="mod-levels">
              <li className="lvl-Beginner">
                <strong>Beginner</strong> Tatta, Natta, Mettu
              </li>
              <li className="lvl-Intermediate">
                <strong>Intermediate</strong> Kuditta Mettu, Visharu, Sarikal
              </li>
              <li className="lvl-Advanced">
                <strong>Advanced</strong> Mandi, Sutral, Teermanam
              </li>
            </ul>
          </div>
          <div className="mod-visual" aria-hidden>
            <Mandala
              bols={km.bols}
              active={2}
              tick={0}
              progress={0.3}
              centerTop="Round 3 of 8"
              centerMain="Tai"
              centerSub="3 · Ring finger"
              className="mod-mandala"
            />
          </div>
        </article>

        <article className="mod mod-combo">
          <div className="mod-copy">
            <h3>A combination builder for your own sequences</h3>
            <p>
              Line up adavus, set repetitions for each step and for the whole sequence, name it, and practise it with the
              rhythm guiding you from step to step.
            </p>
          </div>
          <ol className="combo-visual" aria-label="Example combination">
            <li>
              <span>Tatta Adavu 1</span>
              <em>× 4</em>
            </li>
            <li>
              <span>Natta Adavu 2</span>
              <em>× 4</em>
            </li>
            <li>
              <span>Kuditta Mettu 1</span>
              <em>× 2</em>
            </li>
            <li>
              <span>Teermanam Adavu 1</span>
              <em>× 3</em>
            </li>
            <li className="loop">Whole sequence × 2</li>
          </ol>
        </article>

        <article className="mod mod-songs">
          <div className="mod-copy">
            <h3>Songs explained word by word</h3>
            <p>
              Ten classical compositions in Kannada, Tamil, Telugu and Sanskrit, with the original script, a word-by-word
              gloss and a line-by-line meaning that tells you what to express.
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
            <p className="gloss-line">Come, Lakshmi, bringer of good fortune — the dancer’s hands welcome her into the home.</p>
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
        <p>Natyam — a Software Engineering Lab project by Shreyta Singh (Reg. No. 2612191017).</p>
      </footer>
    </div>
  );
}
