import React, { useState } from 'react';
import { Download, Save, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { downloadJSON } from '../utils/exportUtils';
import { convertWeightValue, weightInputToKg, weightLabel } from '../utils/units';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';

export default function Settings() {
  const { user, setUser, setTheme } = useAuth();
  const prefs = user?.preferences || {};
  const initialUnits = prefs.units || 'metric';

  const [form, setForm] = useState({
    theme: prefs.theme === 'pure' ? 'pure' : 'light',
    units: initialUnits,
    dailyCalorieGoal: prefs.dailyCalorieGoal || 2200,
    dailyProteinGoal: prefs.dailyProteinGoal || 140,
    weeklyWorkoutGoal: prefs.weeklyWorkoutGoal || 4,
    targetWeightDisplay: convertWeightValue(prefs.targetWeightKg || 70, initialUnits),
    isProfilePublic: prefs.isProfilePublic !== false,
    gdprConsent: prefs.gdprConsent !== false,
    notifications: {
      workout: prefs.notifications?.workout !== false,
      nutrition: prefs.notifications?.nutrition !== false,
      goals: prefs.notifications?.goals !== false,
      social: prefs.notifications?.social !== false,
    },
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  function handleUnitsChange(nextUnits) {
    const currentKg = weightInputToKg(form.targetWeightDisplay, form.units) || 70;
    setForm({
      ...form,
      units: nextUnits,
      targetWeightDisplay: convertWeightValue(currentKg, nextUnits),
    });
  }

  async function saveSettings(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const payload = {
        ...form,
        targetWeightKg: weightInputToKg(form.targetWeightDisplay, form.units) || 70,
      };
      delete payload.targetWeightDisplay;
      const res = await apiRequest('/users/preferences', { method: 'PUT', body: payload });
      setUser(res.user);
      setTheme(form.theme);
      setMsg('Preferences saved!');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleExportGDPR() {
    try {
      const payload = await apiRequest('/users/export');
      downloadJSON(`pulsefit-my-data-${user?.username}.json`, payload);
      setMsg('Personal data archive downloaded (JSON).');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div>
        <h1 className="page-title">
          <BlurText text="Settings & Preferences" />
        </h1>
        <p className="muted">Customize theme, measurement units, goals, notifications, and GDPR privacy controls.</p>
      </div>

      {msg && <div className="alert-box alert-success">{msg}</div>}
      {error && <div className="alert-box alert-error">{error}</div>}

      <form onSubmit={saveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <div className="grid-2">
          <SpotlightCard>
            <h2 className="section-title" style={{ marginBottom: '0.9rem' }}>
              Appearance &amp; Units
            </h2>
            <div className="form-grid">
              <div className="field">
                <label>Light Theme Style</label>
                <select
                  className="select"
                  value={form.theme}
                  onChange={(e) => {
                    setForm({ ...form, theme: e.target.value });
                    setTheme(e.target.value);
                  }}
                >
                  <option value="light">Mint Light (Default)</option>
                  <option value="pure">Pure Studio White</option>
                </select>
              </div>

              <div className="field">
                <label>Measurement Units</label>
                <select
                  className="select"
                  value={form.units}
                  onChange={(e) => handleUnitsChange(e.target.value)}
                >
                  <option value="metric">Metric (kg, cm)</option>
                  <option value="imperial">Imperial (lbs, in)</option>
                </select>
              </div>

              <div className="field">
                <label>Daily Calorie Goal (kcal)</label>
                <input
                  type="number"
                  className="input"
                  value={form.dailyCalorieGoal}
                  onChange={(e) => setForm({ ...form, dailyCalorieGoal: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Daily Protein Goal (g)</label>
                <input
                  type="number"
                  className="input"
                  value={form.dailyProteinGoal}
                  onChange={(e) => setForm({ ...form, dailyProteinGoal: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Weekly Workout Goal</label>
                <input
                  type="number"
                  className="input"
                  value={form.weeklyWorkoutGoal}
                  onChange={(e) => setForm({ ...form, weeklyWorkoutGoal: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Target Body Weight ({weightLabel(form.units)})</label>
                <input
                  type="number"
                  step="0.5"
                  className="input"
                  value={form.targetWeightDisplay}
                  onChange={(e) => setForm({ ...form, targetWeightDisplay: e.target.value })}
                />
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)">
            <h2 className="section-title" style={{ marginBottom: '0.9rem' }}>
              Notification &amp; Privacy Controls
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { key: 'workout', label: 'Workout completion notifications' },
                { key: 'nutrition', label: 'Nutrition & meal alerts' },
                { key: 'goals', label: 'Goal & milestone achievement alerts' },
                { key: 'social', label: 'New follower notifications' },
              ].map((item) => (
                <label key={item.key} className="flex-row" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.notifications[item.key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        notifications: { ...form.notifications, [item.key]: e.target.checked },
                      })
                    }
                  />
                  <span style={{ fontSize: '0.9rem' }}>{item.label}</span>
                </label>
              ))}

              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.35rem 0' }} />

              <label className="flex-row" style={{ cursor: 'pointer', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                <input
                  type="checkbox"
                  style={{ marginTop: 4 }}
                  checked={form.isProfilePublic}
                  onChange={(e) => setForm({ ...form, isProfilePublic: e.target.checked })}
                />
                <span style={{ fontSize: '0.9rem' }}>
                  <strong>Public Profile</strong> — allow others to discover and follow me in Search
                </span>
              </label>

              <label className="flex-row" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.gdprConsent}
                  onChange={(e) => setForm({ ...form, gdprConsent: e.target.checked })}
                />
                <span style={{ fontSize: '0.9rem' }}>GDPR data processing consent active</span>
              </label>
            </div>
          </SpotlightCard>
        </div>

        <div className="flex-between">
          <button type="button" className="btn" onClick={handleExportGDPR}>
            <Shield size={15} /> <Download size={14} /> Download My Personal Data (GDPR JSON)
          </button>

          <button type="submit" className="btn btn-primary">
            <Save size={15} /> Save All Settings
          </button>
        </div>
      </form>
    </>
  );
}
