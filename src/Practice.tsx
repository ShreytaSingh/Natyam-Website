
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Practice.css';

function Practice() {
  const navigate = useNavigate();

  const [tempo, setTempo] = useState(80);
  const [repetitions, setRepetitions] = useState(8);
  const [currentCount, setCurrentCount] = useState(0);
  const [started, setStarted] = useState(false);

  const completed = currentCount >= repetitions;

  const handleStart = () => {
    setCurrentCount(0);
    setStarted(true);
  };

  const handleCount = () => {
    if (currentCount < repetitions) {
      setCurrentCount((previous) => previous + 1);
    }
  };

  return (
    <main className="practice-page">

      <header className="practice-header">
        <div className="practice-logo">NATYAM</div>

        <nav className="practice-nav">
          <button onClick={() => navigate('/dashboard')}>Home</button>
          <button onClick={() => navigate('/adavu')}>Adavus</button>
          <button className="active">Practice</button>
          <button onClick={() => navigate('/songs')}>Songs</button>
          <button onClick={() => navigate('/profile')}>Profile</button>
        </nav>
      </header>

      <section className="practice-main">

        <p className="practice-eyebrow">YOUR PRACTICE SPACE</p>
        <h1>Practice with intention.</h1>
        <p className="practice-intro">
          Focus on every movement, every rhythm, every step.
        </p>

        <section className="practice-card">

          <div className="practice-card-top">
            <div>
              <p className="practice-eyebrow">CURRENT SESSION</p>
              <h2>Tatta Adavu</h2>
              <p className="practice-variation">
                Variation 2 · Basic Adavu
              </p>
            </div>

            <div className="practice-symbol">ந</div>
          </div>

          <div className="practice-settings">

            <div className="setting-box">
              <label>TEMPO</label>
              <h3>{tempo} <span>BPM</span></h3>

              <div className="tempo-options">
                {[60, 80, 90, 100, 110, 120].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={
                      tempo === value
                        ? 'tempo-option selected'
                        : 'tempo-option'
                    }
                    onClick={() => setTempo(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-box">
              <label htmlFor="repetitions">REPETITIONS</label>
              <h3>{repetitions}</h3>

              <input
                id="repetitions"
                type="range"
                min="4"
                max="20"
                step="4"
                value={repetitions}
                onChange={(e) => {
                  setRepetitions(Number(e.target.value));
                  setCurrentCount(0);
                  setStarted(false);
                }}
              />

              <div className="range-labels">
                <span>4 times</span>
                <span>20 times</span>
              </div>
            </div>

          </div>

          <div className="practice-progress">
            <p className="practice-eyebrow">YOUR PROGRESS</p>

            <div className="progress-circle">
              <div>
                <strong>{currentCount}</strong>
                <span>of {repetitions}</span>
              </div>
            </div>

            <p className="progress-caption">
              {completed
                ? 'Beautifully done! Practice completed.'
                : 'One step at a time.'}
            </p>
          </div>

          {!started ? (
            <button className="practice-action" onClick={handleStart}>
              Start Practice →
            </button>
          ) : completed ? (
            <button className="practice-action" onClick={handleStart}>
              Practice Again ↻
            </button>
          ) : (
            <button className="practice-action" onClick={handleCount}>
              Complete Repetition {currentCount + 1} →
            </button>
          )}

        </section>

        <button
          className="back-to-library"
          onClick={() => navigate('/adavu')}
        >
          ← Back to Adavu Library
        </button>

      </section>

    </main>
  );
}

export default Practice;
