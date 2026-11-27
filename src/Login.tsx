
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setError('');
    navigate('/dashboard');
  };

  return (
    <main className="login-page">
      <section className="login-card">

        <Link to="/" className="back-link">
          ← Back
        </Link>

        <div className="login-brand">NATYAM</div>

        <p className="login-subtitle">WELCOME BACK</p>

        <div className="login-divider" />

        <h1>
          Continue your
          <br />
          dance journey.
        </h1>

        <p className="login-description">
          Sign in to continue learning, practising
          and exploring the world of Bharatanatyam.
        </p>

        <form onSubmit={handleLogin}>

          <label htmlFor="email">Email address</label>

          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }}
          />

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
          />

          {error && (
            <p className="login-message">
              {error}
            </p>
          )}

          <button type="submit" className="login-button">
            Login →
          </button>

        </form>

        <p className="signup-text">
          Don't have an account?{' '}
          <Link to="/signup">Sign up</Link>
        </p>

        <p className="login-footer">
          ROOTED IN TRADITION. DESIGNED FOR YOU.
        </p>

      </section>
    </main>
  );
}

export default Login;
