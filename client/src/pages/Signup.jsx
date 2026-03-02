import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signup, verifyOtp } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';

export default function Signup() {
  const [firstName, setFirstName] = useState('Harsh');
  const [lastName, setLastName] = useState('Singh');
  const [username, setUsername] = useState('harsh_codes');
  const [email, setEmail] = useState('harsh@example.com');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { setTokenAndUser } = useAuth();

  const tokenFromResponse = (data) => data?.token ?? data?.data?.token;

  async function handleSignup(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signup(username, email, password);
      setStep('otp');
    } catch (err) {
      setError(err?.message || err?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await verifyOtp(email, otp);
      const token = tokenFromResponse(data);
      if (!token) {
        setError('Verification succeeded but no token received.');
        return;
      }
      await setTokenAndUser(token);
      navigate('/practice');
    } catch (err) {
      setError(err?.message || err?.data?.message || 'Invalid or expired code');
    } finally {
      setLoading(false);
    }
  }

  if (step === 'otp') {
    return (
      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-logo">
            <span className="logo-static">&lt;Code</span>
            <span className="logo-verse">Verse</span>
            <span className="logo-static">/&gt;</span>
          </div>
          <h2 className="auth-heading">Verify your email</h2>
          <p className="auth-sub">
            We sent a 6-digit code to <strong>{email}</strong>. Enter it below to activate your
            account.
          </p>
          <form className="auth-form" onSubmit={handleVerifyOtp}>
            <div className="input-group">
              <label>Verification code</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength={6}
              />
            </div>
            {error && <div style={{ color: '#fecaca', fontSize: '0.85rem' }}>{error}</div>}
            <button className="auth-btn" type="submit" disabled={loading || otp.length !== 6}>
              {loading ? 'Verifying...' : 'Verify & sign in'}
            </button>
            <div className="auth-switch">
              Entered wrong email?{' '}
              <a onClick={() => setStep('form')}>
                Go back
              </a>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-content">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-static">&lt;Code</span>
          <span className="logo-verse">Verse</span>
          <span className="logo-static">/&gt;</span>
        </div>
        <h2 className="auth-heading">Create account</h2>
        <p className="auth-sub">Join thousands of coders competing worldwide</p>
        <form className="auth-form" onSubmit={handleSignup}>
          <div className="name-row">
            <div className="input-group">
              <label>First Name</label>
              <input
                type="text"
                placeholder="Harsh"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Last Name</label>
              <input
                type="text"
                placeholder="Singh"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>
          <div className="input-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="harsh_codes"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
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
          {error && <div style={{ color: '#fecaca', fontSize: '0.85rem' }}>{error}</div>}
          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? 'Sending code...' : 'Create Account'}
          </button>
          <div className="auth-divider">or</div>
          <div className="auth-switch">
            Already have an account?{' '}
            <a onClick={() => navigate('/login')}>
              Login
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}

