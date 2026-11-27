
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();

  return (
    <main className="dashboard-page">

      <header className="dashboard-header">
        <div className="dashboard-logo">NATYAM</div>

        <nav className="dashboard-nav">
          <button className="active">Home</button>
          <button onClick={() => navigate('/adavu')}>Adavus</button>
          <button onClick={() => navigate('/practice')}>Practice</button>
          <button onClick={() => navigate('/songs')}>Songs</button>
          <button onClick={() => navigate('/profile')}>Profile</button>
        </nav>

        <div className="user-avatar">AK</div>
      </header>

      <section className="dashboard-main">

        <div className="dashboard-greeting">
          <div>
            <p className="eyebrow">YOUR DANCE JOURNEY</p>
            <h1>Namaste, Ananya <span>🙏</span></h1>
            <p className="greeting-description">
              Every step brings you closer to your art.
            </p>
          </div>

          <div className="welcome-date">
            NATYAM · YOUR PERSONAL DANCE SPACE
          </div>
        </div>

        <section className="continue-card">
          <div className="continue-content">
            <p className="eyebrow light">PICK UP WHERE YOU LEFT OFF</p>
            <h2>Continue Practicing</h2>
            <p>Natta Adavu · Variation 1</p>

            <div className="practice-details">
              <span>↻ 4 Repetitions</span>
              <span>♩ 80 BPM</span>
            </div>

            <button
              className="light-button"
              onClick={() => navigate('/practice')}
            >
              Continue Practice →
            </button>
          </div>

          <div className="dance-symbol">ந</div>
        </section>

        <div className="section-heading">
          <div>
            <p className="eyebrow">DISCOVER NATYAM</p>
            <h2>Explore your practice</h2>
          </div>
        </div>

        <section className="feature-grid">

          <article className="feature-card">
            <div className="feature-icon">✧</div>
            <p className="eyebrow">LEARN</p>
            <h3>Adavu Library</h3>
            <p>Explore fundamental Bharatanatyam steps and variations.</p>
            <button onClick={() => navigate('/adavu')}>
              Explore Adavus →
            </button>
          </article>

          <article className="feature-card">
            <div className="feature-icon">♫</div>
            <p className="eyebrow">CREATE</p>
            <h3>Combination Builder</h3>
            <p>Bring different adavus together to create sequences.</p>
            <button onClick={() => navigate('/combination')}>
              Build Combination →
            </button>
          </article>

          <article className="feature-card">
            <div className="feature-icon">♪</div>
            <p className="eyebrow">UNDERSTAND</p>
            <h3>Song Library</h3>
            <p>Discover compositions, lyrics and their meanings.</p>
            <button onClick={() => navigate('/songs')}>
              Explore Songs →
            </button>
          </article>

        </section>

        <section className="progress-section">
          <div>
            <p className="eyebrow">YOUR CONSISTENCY</p>
            <h2>A little progress every day.</h2>
          </div>

          <div className="progress-stats">
            <div className="stat-card">
              <span>◷</span>
              <h3>42 min</h3>
              <p>This week</p>
            </div>

            <div className="stat-card">
              <span>✧</span>
              <h3>4 days</h3>
              <p>Practice streak</p>
            </div>

            <div className="stat-card">
              <span>✦</span>
              <h3>12</h3>
              <p>Sessions completed</p>
            </div>
          </div>
        </section>

        <footer className="dashboard-footer">
          NATYAM · ROOTED IN TRADITION. DESIGNED FOR YOU.
        </footer>

      </section>
    </main>
  );
}

export default Dashboard;
