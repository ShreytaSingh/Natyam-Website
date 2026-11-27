
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Combination.css';

const adavuList = [
  { id: 1, name: 'Tatta Adavu', variation: 'Variation 1', level: 'Basic' },
  { id: 2, name: 'Tatta Adavu', variation: 'Variation 2', level: 'Basic' },
  { id: 3, name: 'Natta Adavu', variation: 'Variation 1', level: 'Basic' },
  { id: 4, name: 'Natta Adavu', variation: 'Variation 2', level: 'Intermediate' },
  { id: 5, name: 'Vishan Adavu', variation: 'Variation 1', level: 'Intermediate' },
  { id: 6, name: 'Tatta Metta Adavu', variation: 'Variation 1', level: 'Intermediate' },
  { id: 7, name: 'Teermanam Adavu', variation: 'Variation 1', level: 'Advanced' },
  { id: 8, name: 'Kuditta Metta Adavu', variation: 'Variation 1', level: 'Advanced' },
];

type SequenceStep = {
  sequenceId: number;
  adavuId: number;
};

function Combination() {
  const navigate = useNavigate();

  const [sequence, setSequence] = useState<SequenceStep[]>([]);
  const [selectedLevel, setSelectedLevel] = useState('All');

  const filteredAdavus = adavuList.filter(
    (adavu) =>
      selectedLevel === 'All' || adavu.level === selectedLevel
  );

  const addAdavu = (adavuId: number) => {
    setSequence((previous) => [
      ...previous,
      {
        sequenceId: Date.now() + Math.random(),
        adavuId,
      },
    ]);
  };

  const removeAdavu = (sequenceId: number) => {
    setSequence((previous) =>
      previous.filter((step) => step.sequenceId !== sequenceId)
    );
  };

  const moveAdavu = (index: number, direction: number) => {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= sequence.length) return;

    setSequence((previous) => {
      const updated = [...previous];
      [updated[index], updated[newIndex]] = [
        updated[newIndex],
        updated[index],
      ];
      return updated;
    });
  };

  const resetSequence = () => {
    setSequence([]);
  };

  return (
    <main className="combination-page">

      <header className="combination-header">
        <div className="combination-logo">NATYAM</div>

        <nav className="combination-nav">
          <button onClick={() => navigate('/dashboard')}>Home</button>
          <button onClick={() => navigate('/adavu')}>Adavus</button>
          <button onClick={() => navigate('/practice')}>Practice</button>
          <button onClick={() => navigate('/songs')}>Songs</button>
          <button onClick={() => navigate('/profile')}>Profile</button>
        </nav>
      </header>

      <section className="combination-main">

        <div className="combination-intro">
          <p className="combination-eyebrow">CREATE YOUR OWN SEQUENCE</p>
          <h1>Bring your movements together.</h1>
          <p>
            Select your favourite adavus and arrange them
            into a sequence of your own.
          </p>
        </div>

        <div className="combination-layout">

          <section className="available-section">

            <div className="combination-section-heading">
              <div>
                <p className="combination-eyebrow">EXPLORE</p>
                <h2>Available Adavus</h2>
              </div>
            </div>

            <div className="level-filters">
              {['All', 'Basic', 'Intermediate', 'Advanced'].map(
                (level) => (
                  <button
                    key={level}
                    className={selectedLevel === level ? 'selected' : ''}
                    onClick={() => setSelectedLevel(level)}
                  >
                    {level}
                  </button>
                )
              )}
            </div>

            <div className="available-adavu-list">
              {filteredAdavus.map((adavu) => (
                <article className="available-adavu" key={adavu.id}>
                  <div>
                    <h3>{adavu.name}</h3>
                    <p>
                      {adavu.variation} · {adavu.level}
                    </p>
                  </div>

                  <button
                    className="add-adavu-button"
                    onClick={() => addAdavu(adavu.id)}
                  >
                    + Add
                  </button>
                </article>
              ))}
            </div>

          </section>

          <section className="sequence-section">

            <div className="combination-section-heading">
              <div>
                <p className="combination-eyebrow">YOUR CREATION</p>
                <h2>My Sequence</h2>
              </div>

              <span>{sequence.length} steps</span>
            </div>

            {sequence.length === 0 ? (
              <div className="empty-sequence">
                <div className="empty-sequence-symbol">✧</div>
                <h3>Your sequence begins here.</h3>
                <p>
                  Add adavus from the library to start
                  creating your combination.
                </p>
              </div>
            ) : (
              <div className="sequence-list">
                {sequence.map((step, index) => {
                  const adavu = adavuList.find(
                    (item) => item.id === step.adavuId
                  );

                  if (!adavu) return null;

                  return (
                    <article
                      className="sequence-item"
                      key={step.sequenceId}
                    >
                      <span className="sequence-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <div className="sequence-details">
                        <h3>{adavu.name}</h3>
                        <p>{adavu.variation}</p>
                      </div>

                      <div className="sequence-controls">
                        <button
                          aria-label="Move step up"
                          disabled={index === 0}
                          onClick={() => moveAdavu(index, -1)}
                        >
                          ↑
                        </button>

                        <button
                          aria-label="Move step down"
                          disabled={index === sequence.length - 1}
                          onClick={() => moveAdavu(index, 1)}
                        >
                          ↓
                        </button>

                        <button
                          aria-label="Remove step"
                          onClick={() => removeAdavu(step.sequenceId)}
                        >
                          ×
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="sequence-actions">
              <button
                className="reset-sequence-button"
                onClick={resetSequence}
                disabled={sequence.length === 0}
              >
                Reset
              </button>

              <button
                className="save-sequence-button"
                disabled={sequence.length === 0}
                onClick={() => alert('Sequence saving will be available in the next development phase.')}
              >
                Save Sequence →
              </button>
            </div>

          </section>

        </div>

        <button
          className="combination-back-button"
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </button>

      </section>

    </main>
  );
}

export default Combination;
