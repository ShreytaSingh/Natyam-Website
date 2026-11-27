
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Login from './Login';
import './App.css';
import Dashboard from './Dashboard';
import AdavuLibrary from './AdavuLibrary';
import Practice from './Practice';
import Songs from './Songs';
import Profile from './Profile';
import Combination from './Combination';

function Welcome() {
  const navigate = useNavigate();

  return (
    <main className="welcome-page">
      <section className="welcome-content">
        <div className="brand-mark">N</div>

        <h1>NATYAM</h1>

        <p className="tagline">
          PRACTICE. CREATE. UNDERSTAND.
        </p>

        <div className="divider">
          <span>✦</span>
        </div>

        <p className="description">
          Your personal space to learn, explore,
          <br />
          and grow through dance.
        </p>

        <button
          className="begin-button"
          onClick={() => navigate('/login')}
        >
          Begin your journey <span>→</span>
        </button>

        <p className="footer-note">
          ROOTED IN TRADITION. DESIGNED FOR YOU.
        </p>
      </section>
    </main>
  );
}

function Signup() {
  const navigate = useNavigate();

  return (
    <main className="welcome-page">
      <section className="welcome-content">
        <h1>NATYAM</h1>
        <p className="tagline">CREATE YOUR ACCOUNT</p>
        <p className="description">
          Registration will be available in our next development phase.
        </p>
        <button className="begin-button" onClick={() => navigate('/login')}>
          Back to Login →
        </button>
      </section>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/adavu" element={<AdavuLibrary />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/songs" element={<Songs />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/combination" element={<Combination />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
