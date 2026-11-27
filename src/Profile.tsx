
import { useNavigate } from 'react-router-dom';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();

  return (
    <main className="profile-page">

      <header className="profile-header">
        <div className="profile-logo">NATYAM</div>

        <nav className="profile-nav">
          <button onClick={() => navigate('/dashboard')}>Home</button>
          <button onClick={() => navigate('/adavu')}>Adavus</button>
          <button onClick={() => navigate('/practice')}>Practice</button>
          <button onClick={() => navigate('/songs')}>Songs</button>
          <button className="active">Profile</button>
        </nav>
      </header>

      <section className="profile-main">

        <div className="profile-intro">
          <p className="profile-eyebrow">YOUR NATYAM SPACE</p>
          <h1>Your dance journey.</h1>
          <p>Every practice session is a step in your journey.</p>
        </div>

        <section className="profile-card">

          <div className="profile-avatar">AK</div>

          <h2>Ananya Kumar</h2>
          <p className="profile-member">NATYAM MEMBER</p>

          <div className="profile-divider" />

          <div className="profile-details">
            <div>
              <span>EMAIL ADDRESS</span>
              <p>ananya@example.com</p>
            </div>

            <div>
              <span>DANCE FORM</span>
              <p>Bharatanatyam</p>
            </div>

            <div>
              <span>MEMBER SINCE</span>
              <p>November 2026</p>
            </div>
          </div>

          <button
            className="edit-profile-button"
            onClick={() => alert('Profile editing will be available in the next development phase.')}
          >
            Edit Profile
          </button>

        </section>

        <section className="profile-progress">

          <div className="profile-section-heading">
            <p className="profile-eyebrow">YOUR CONSISTENCY</p>
            <h2>Practice overview</h2>
          </div>

          <div className="profile-stats">

            <article className="profile-stat-card">
              <span>◷</span>
              <h3>42 min</h3>
              <p>Practice this week</p>
            </article>

            <article className="profile-stat-card">
              <span>✧</span>
              <h3>4 days</h3>
              <p>Practice streak</p>
            </article>

            <article className="profile-stat-card">
              <span>✦</span>
              <h3>12</h3>
              <p>Sessions completed</p>
            </article>

          </div>

        </section>

        <button
          className="profile-back-button"
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </button>

      </section>

    </main>
  );
}

export default Profile;
