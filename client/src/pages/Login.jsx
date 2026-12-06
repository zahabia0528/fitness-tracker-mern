import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SpotlightCard from '../components/ui/SpotlightCard';
import BlurText from '../components/ui/BlurText';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(identifier, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page grid-backdrop ambient-3d-wrap">
      <div className="orb-3d orb-3d-mint" aria-hidden="true" />
      <div className="orb-3d orb-3d-violet" aria-hidden="true" />
      <SpotlightCard className="auth-card" maxTilt={4} style={{ padding: '2rem', zIndex: 1 }}>
        <Link to="/" className="brand" style={{ padding: 0, marginBottom: '1.2rem' }}>
          <span className="brand-badge">
            <Activity size={18} strokeWidth={2.5} />
          </span>
          <span>PulseFit</span>
        </Link>

        <h1 className="page-title" style={{ marginBottom: '0.3rem' }}>
          <BlurText text="Welcome back" />
        </h1>
        <p className="muted" style={{ marginBottom: '1.4rem' }}>
          Sign in securely with your username or email.
        </p>

        {error && (
          <div className="alert-box alert-error" style={{ marginBottom: '1rem' }} role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div className="field">
            <label htmlFor="login-id">Username or Email</label>
            <input
              id="login-id"
              className="input"
              type="text"
              required
              placeholder="e.g. aliraza or ali@email.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="login-pass">Password</label>
            <input
              id="login-pass"
              className="input"
              type="password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: '0.35rem' }}>
            <LogIn size={16} /> {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="muted" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          New to PulseFit?{' '}
          <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </SpotlightCard>
    </div>
  );
}
