
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Songs.css';

const songs = [
  {
    id: 1,
    title: 'Bhagyada Lakshmi Baramma',
    language: 'Kannada',
    composer: 'Purandara Dasa',
    category: 'Devotional',
    description: 'A devotional composition welcoming Goddess Lakshmi.',
  },
  {
    id: 2,
    title: 'Alaipayuthey Kanna',
    language: 'Tamil',
    composer: 'Oothukkadu Venkata Kavi',
    category: 'Krishna',
    description: 'A composition expressing devotion and love for Krishna.',
  },
  {
    id: 3,
    title: 'Krishna Nee Begane Baaro',
    language: 'Kannada',
    composer: 'Vyasatirtha',
    category: 'Krishna',
    description: 'A devotional song inviting Lord Krishna to appear.',
  },
  {
    id: 4,
    title: 'Brahmam Okate',
    language: 'Telugu',
    composer: 'Annamacharya',
    category: 'Devotional',
    description: 'A composition reflecting the idea of equality and unity.',
  },
  {
    id: 5,
    title: 'Chinnanchiru Kiliye',
    language: 'Tamil',
    composer: 'Subramania Bharati',
    category: 'Classical',
    description: 'A beautiful composition expressing affection and love.',
  },
  {
    id: 6,
    title: 'Jo Achyutananda',
    language: 'Telugu',
    composer: 'Annamacharya',
    category: 'Devotional',
    description: 'A gentle devotional lullaby dedicated to Lord Krishna.',
  },
];

const languages = ['All', 'Kannada', 'Tamil', 'Telugu'];

function Songs() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [activeLanguage, setActiveLanguage] = useState('All');
  const [selectedSong, setSelectedSong] = useState<number | null>(null);

  const filteredSongs = songs.filter((song) => {
    const matchesLanguage =
      activeLanguage === 'All' || song.language === activeLanguage;

    const matchesSearch =
      song.title.toLowerCase().includes(search.toLowerCase()) ||
      song.composer.toLowerCase().includes(search.toLowerCase());

    return matchesLanguage && matchesSearch;
  });

  const selected = songs.find((song) => song.id === selectedSong);

  return (
    <main className="songs-page">

      <header className="songs-header">
        <div className="songs-logo">NATYAM</div>

        <nav className="songs-nav">
          <button onClick={() => navigate('/dashboard')}>Home</button>
          <button onClick={() => navigate('/adavu')}>Adavus</button>
          <button onClick={() => navigate('/practice')}>Practice</button>
          <button className="active">Songs</button>
          <button onClick={() => navigate('/profile')}>Profile</button>
        </nav>
      </header>

      <section className="songs-main">

        <div className="songs-intro">
          <p className="songs-eyebrow">EXPLORE THE MUSIC</p>
          <h1>Every song tells a story.</h1>
          <p>
            Discover the compositions behind the movements
            and understand the poetry within every performance.
          </p>
        </div>

        <div className="songs-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search by song or composer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="language-filters">
          {languages.map((language) => (
            <button
              key={language}
              className={
                activeLanguage === language ? 'selected' : ''
              }
              onClick={() => setActiveLanguage(language)}
            >
              {language}
            </button>
          ))}
        </div>

        <div className="songs-heading">
          <div>
            <p className="songs-eyebrow">THE COLLECTION</p>
            <h2>Song Library</h2>
          </div>

          <span>{filteredSongs.length} compositions</span>
        </div>

        <section className="songs-grid">

          {filteredSongs.map((song) => (
            <article className="song-card" key={song.id}>

              <div className="song-card-symbol">♫</div>

              <p className="song-category">{song.category}</p>

              <h3>{song.title}</h3>

              <p className="song-composer">
                Composed by {song.composer}
              </p>

              <div className="song-card-footer">
                <span>{song.language}</span>

                <button onClick={() => setSelectedSong(song.id)}>
                  Explore Song →
                </button>
              </div>

            </article>
          ))}

          {filteredSongs.length === 0 && (
            <div className="no-songs">
              <h3>No compositions found</h3>
              <p>Try another song name or language.</p>
            </div>
          )}

        </section>

        {selected && (
          <div
            className="song-modal-overlay"
            onClick={() => setSelectedSong(null)}
          >
            <section
              className="song-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="song-modal-close"
                onClick={() => setSelectedSong(null)}
              >
                ×
              </button>

              <p className="songs-eyebrow">SONG DETAILS</p>

              <h2>{selected.title}</h2>

              <p className="modal-composer">
                {selected.composer} · {selected.language}
              </p>

              <div className="modal-divider" />

              <h3>About the composition</h3>
              <p>{selected.description}</p>

              <div className="lyrics-placeholder">
                <h3>Lyrics & English Meaning</h3>
                <p>
                  Lyrics and line-by-line English meanings
                  will be added in the next development phase.
                </p>
              </div>

              <button
                className="modal-close-button"
                onClick={() => setSelectedSong(null)}
              >
                Close
              </button>

            </section>
          </div>
        )}

      </section>

    </main>
  );
}

export default Songs;
