import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SpotlightCard from '../components/ui/SpotlightCard';
import BlurText from '../components/ui/BlurText';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    fitnessGoal: 'Build Muscle & Strength',
    profilePicture: '',
    gdprConsent: true,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      setError('Profile picture must be under 300KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, profilePicture: reader.result }));
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.gdprConsent) {
      setError('Please accept the data privacy consent to continue.');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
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
      <SpotlightCard className="auth-card" maxTilt={3.5} style={{ maxWidth: 520, padding: '2rem', zIndex: 1 }}>
        <Link to="/" className="brand" style={{ padding: 0, marginBottom: '1rem' }}>
          <span className="brand-badge">
            <Activity size={18} strokeWidth={2.5} />
          </span>
          <span>PulseFit</span>
        </Link>

        <h1 className="page-title" style={{ marginBottom: '0.3rem' }}>
          <BlurText text="Create your account" />
        </h1>
        <p className="muted" style={{ marginBottom: '1.35rem' }}>
          Start tracking workouts, daily nutrition, and real body progress.
        </p>

        {error && (
          <div className="alert-box alert-error" style={{ marginBottom: '1rem' }} role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              name="name"
              className="input"
              required
              placeholder="e.g. Hamza Ahmed"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="reg-username">Unique Username</label>
            <input
              id="reg-username"
              name="username"
              className="input"
              required
              minLength={3}
              placeholder="e.g. hamza_fit"
              value={form.username}
              onChange={handleChange}
            />
          </div>

          <div className="field full">
            <label htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="input"
              required
              placeholder="hamza@example.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="reg-password">Password (min 6 chars)</label>
            <input
              id="reg-password"
              name="password"
              type="password"
              className="input"
              required
              minLength={6}
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="reg-goal">Primary Fitness Goal</label>
            <select id="reg-goal" name="fitnessGoal" className="select" value={form.fitnessGoal} onChange={handleChange}>
              <option>Build Muscle &amp; Strength</option>
              <option>Lose Weight &amp; Burn Fat</option>
              <option>Improve Cardio Endurance</option>
              <option>Stay Fit &amp; Active</option>
            </select>
          </div>

          <div className="field full">
            <label htmlFor="reg-pic">Profile Picture (Optional — Upload or paste URL)</label>
            <div className="flex-row">
              <input
                id="reg-pic"
                name="profilePicture"
                className="input"
                style={{ flex: 1 }}
                placeholder="https://... or choose file"
                value={form.profilePicture.startsWith('data:') ? 'Image attached' : form.profilePicture}
                onChange={handleChange}
              />
              <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                Upload
                <input type="file" accept="image/*" onChange={handleFileChange} hidden />
              </label>
            </div>
          </div>

          <label className="field full" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.55rem', cursor: 'pointer' }}>
            <input type="checkbox" name="gdprConsent" checked={form.gdprConsent} onChange={handleChange} />
            <span className="muted" style={{ fontSize: '0.82rem' }}>
              I consent to secure storage of my fitness data (GDPR compliant — export or control privacy anytime in Settings).
            </span>
          </label>

          <button type="submit" className="btn btn-primary field full" disabled={submitting} style={{ flexDirection: 'row' }}>
            <UserPlus size={16} /> {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="muted" style={{ marginTop: '1.2rem', textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </SpotlightCard>
    </div>
  );
}
