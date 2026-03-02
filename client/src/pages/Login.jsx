import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      const redirectTo = location.state?.from?.pathname || '/practice';
      navigate(redirectTo);
    } catch (err) {
      setError(err?.message || err?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-content">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-static">&lt;Code</span>
          <span className="logo-verse">Verse</span>
          <span className="logo-static">/&gt;</span>
        </div>
        <h2 className="auth-heading">Welcome back</h2>
        <p className="auth-sub">Sign in to continue your coding journey</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="harsh@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="forgot-link">
            <a>Forgot password?</a>
          </div>
          {error && <div style={{ color: '#fecaca', fontSize: '0.85rem' }}>{error}</div>}
          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
          <div className="auth-divider">or</div>
          <div className="auth-switch">
            Don&apos;t have an account?{' '}
            <a onClick={() => navigate('/signup')}>Sign up</a>
          </div>
        </form>
      </div>
    </div>
  );
}

