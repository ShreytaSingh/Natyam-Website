
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdavuLibrary.css';

const adavus = [
  {
    name: 'Tatta Adavu',
    category: 'Basic',
    variation: '8 Variations',
    description: 'Fundamental rhythmic footwork performed with flat-foot stamping.',
    difficulty: 'Beginner',
  },
  {
    name: 'Natta Adavu',
    category: 'Basic',
    variation: '8 Variations',
    description: 'Combines stretching movements with rhythmic footwork.',
    difficulty: 'Beginner',
  },
  {
    name: 'Vishnu Adavu',
    category: 'Intermediate',
    variation: '8 Variations',
    description: 'Involves expansive movements and coordinated hand gestures.',
    difficulty: 'Intermediate',
  },
  {
    name: 'Tatta Metta Adavu',
    category: 'Basic',
    variation: '6 Variations',
    description: 'Alternates between stamping and lifting the heels.',
    difficulty: 'Beginner',
  },
  {
    name: 'Teermanam Adavu',
    category: 'Advanced',
    variation: '5 Variations',
    description: 'Rhythmic concluding patterns used in dance sequences.',
    difficulty: 'Advanced',
  },
  {
    name: 'Kuditta Metta Adavu',
    category: 'Intermediate',
    variation: '6 Variations',
    description: 'Combines jumping movements with rhythmic heel placement.',
    difficulty: 'Intermediate',
  },
];

const categories = ['All', 'Basic', 'Intermediate', 'Advanced'];

function AdavuLibrary() {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedAdavu, setSelectedAdavu] = useState<string | null>(null);

  const filteredAdavus = adavus.filter((adavu) => {
    const matchesCategory =
      activeCategory === 'All' || adavu.category === activeCategory;

    const matchesSearch = adavu.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const selected = adavus.find(
    (adavu) => adavu.name === selectedAdavu
  );

  return (
    <main className="adavu-page">

      <header className="adavu-header">
        <button className="adavu-logo" onClick={() => navigate('/dashboard')}>
          NATYAM
        </button>

        <nav className="adavu-nav">
          <button onClick={() => navigate('/dashboard')}>Home</button>
          <button className="active">Adavus</button>
          <button onClick={() => navigate('/practice')}>Practice</button>
          <button onClick={() => navigate('/songs')}>Songs</button>
          <button onClick={() => navigate('/profile')}>Profile</button>
        </nav>
      </header>

      <section className="adavu-content">

        <div className="adavu-heading">
          <button
            className="adavu-back"
            onClick={() => navigate('/dashboard')}
          >
            ← Back to Dashboard
          </button>

          <p className="eyebrow">LEARN THE FOUNDATIONS</p>
          <h1>Adavu Library</h1>

          <p className="adavu-intro">
            Explore the building blocks of Bharatanatyam.
            Learn each movement, one step at a time.
          </p>
        </div>

        <div className="adavu-tools">

          <div className="adavu-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search for an adavu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category ? 'selected' : ''
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

        </div>

        <div className="adavu-results-heading">
          <h2>Explore Adavus</h2>
          <span>{filteredAdavus.length} movements</span>
        </div>

        <section className="adavu-grid">

          {filteredAdavus.map((adavu, index) => (
            <article className="adavu-card" key={adavu.name}>

              <div className="adavu-card-top">
                <span className="adavu-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="difficulty">
                  {adavu.difficulty}
                </span>
              </div>

              <div className="adavu-decoration">✧</div>

              <p className="eyebrow">{adavu.category.toUpperCase()}</p>

              <h3>{adavu.name}</h3>

              <p className="adavu-description">
                {adavu.description}
              </p>

              <div className="adavu-card-bottom">
                <span>{adavu.variation}</span>

                <button
                  onClick={() => setSelectedAdavu(adavu.name)}
                >
                  View Details →
                </button>
              </div>

            </article>
          ))}

          {filteredAdavus.length === 0 && (
            <p className="no-adavus">
              No adavus found. Try another search.
            </p>
          )}

        </section>

        <footer className="adavu-footer">
          NATYAM · ROOTED IN TRADITION. DESIGNED FOR YOU.
        </footer>

      </section>

      {selected && (
        <div
          className="adavu-modal-overlay"
          onClick={() => setSelectedAdavu(null)}
        >
          <section
            className="adavu-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedAdavu(null)}
            >
              ✕
            </button>

            <p className="eyebrow">ADAVU DETAILS</p>
            <h2>{selected.name}</h2>

            <p>{selected.description}</p>

            <div className="modal-info">
              <span>Category: {selected.category}</span>
              <span>Level: {selected.difficulty}</span>
              <span>{selected.variation}</span>
            </div>

            <button
              className="modal-practice-button"
              onClick={() => navigate('/practice')}
            >
              Start Practising →
            </button>
          </section>
        </div>
      )}

    </main>
  );
}

export default AdavuLibrary;
