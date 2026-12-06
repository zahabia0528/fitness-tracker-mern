import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, TrendingUp, X } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  convertWeightValue,
  formatLength,
  formatWeight,
  lengthInputToCm,
  lengthLabel,
  todayLocal,
  weightInputToKg,
  weightLabel,
} from '../utils/units';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';
import LineChart from '../components/charts/LineChart';

const getEmptyProgress = () => ({
  date: todayLocal(),
  weight: '',
  bodyFatPercent: '',
  chest: '',
  waist: '',
  arms: '',
  runTimeMinutes: '',
  liftingMax: '',
  notes: '',
});

export default function Progress() {
  const { units } = useAuth();
  const [entries, setEntries] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(getEmptyProgress);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function loadProgress() {
    try {
      const list = await apiRequest('/progress');
      setEntries(list);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadProgress();
  }, []);

  function startEdit(p) {
    const convertLen = (cm) => {
      if (cm == null) return '';
      return units === 'imperial' ? (cm / 2.54).toFixed(1) : String(cm);
    };
    setEditingId(p._id);
    setForm({
      date: new Date(p.date).toISOString().slice(0, 10),
      weight: String(convertWeightValue(p.weightKg, units)),
      bodyFatPercent: p.bodyFatPercent ?? '',
      chest: convertLen(p.chestCm),
      waist: convertLen(p.waistCm),
      arms: convertLen(p.armsCm),
      runTimeMinutes: p.runTimeMinutes ?? '',
      liftingMax: p.liftingMaxKg != null ? String(convertWeightValue(p.liftingMaxKg, units)) : '',
      notes: p.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(getEmptyProgress());
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const body = {
        date: form.date,
        weightKg: weightInputToKg(form.weight, units),
        bodyFatPercent: form.bodyFatPercent,
        chestCm: lengthInputToCm(form.chest, units),
        waistCm: lengthInputToCm(form.waist, units),
        armsCm: lengthInputToCm(form.arms, units),
        runTimeMinutes: form.runTimeMinutes,
        liftingMaxKg: weightInputToKg(form.liftingMax, units),
        notes: form.notes,
      };
      if (editingId) {
        await apiRequest(`/progress/${editingId}`, { method: 'PUT', body });
        setMsg('Progress record updated!');
      } else {
        await apiRequest('/progress', { method: 'POST', body });
        setMsg('Progress snapshot recorded!');
      }
      setEditingId(null);
      setForm(getEmptyProgress());
      loadProgress();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this progress record?')) return;
    try {
      await apiRequest(`/progress/${id}`, { method: 'DELETE' });
      setEntries((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const chronological = [...entries].reverse();
  const weightSeries = chronological.map((p) => ({
    label: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: convertWeightValue(p.weightKg, units),
  }));
  const liftingSeries = chronological
    .filter((p) => p.liftingMaxKg)
    .map((p) => ({
      label: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: convertWeightValue(p.liftingMaxKg, units),
    }));

  return (
    <>
      <div className="page-banner">
        <img src="/images/cardio-track.jpg" alt="Morning outdoor running track with shoes and fitness watch" />
        <div className="page-banner-overlay">
          <div>
            <h1 className="page-title">
              <BlurText text="Progress Tracker" />
            </h1>
            <p className="muted">Record body weight, measurements, run times, and strength PRs over time.</p>
          </div>
        </div>
      </div>

      {msg && <div className="alert-box alert-success">{msg}</div>}
      {error && <div className="alert-box alert-error">{error}</div>}

      <SpotlightCard>
        <div className="flex-between" style={{ marginBottom: '0.9rem' }}>
          <h2 className="section-title">
            {editingId ? 'Edit Progress Check-In' : 'Record New Progress Check-In'}
          </h2>
          {editingId && (
            <button type="button" className="btn btn-sm" onClick={cancelEdit}>
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label>Date</label>
            <input
              type="date"
              className="input"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Body Weight ({weightLabel(units)}) *</label>
            <input
              type="number"
              step="0.1"
              min="1"
              required
              className="input"
              placeholder={units === 'imperial' ? 'e.g. 165' : 'e.g. 74.5'}
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Body Fat (%)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="80"
              className="input"
              placeholder="e.g. 16.5"
              value={form.bodyFatPercent}
              onChange={(e) => setForm({ ...form, bodyFatPercent: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Top Lift PR ({weightLabel(units)})</label>
            <input
              type="number"
              step="0.5"
              min="0"
              className="input"
              placeholder="e.g. 90"
              value={form.liftingMax}
              onChange={(e) => setForm({ ...form, liftingMax: e.target.value })}
            />
          </div>

          <div className="field">
            <label>5K Run Time (minutes)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              className="input"
              placeholder="e.g. 24.5"
              value={form.runTimeMinutes}
              onChange={(e) => setForm({ ...form, runTimeMinutes: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Waist ({lengthLabel(units)})</label>
            <input
              type="number"
              step="0.1"
              min="0"
              className="input"
              value={form.waist}
              onChange={(e) => setForm({ ...form, waist: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Chest ({lengthLabel(units)})</label>
            <input
              type="number"
              step="0.1"
              min="0"
              className="input"
              value={form.chest}
              onChange={(e) => setForm({ ...form, chest: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Arms ({lengthLabel(units)})</label>
            <input
              type="number"
              step="0.1"
              min="0"
              className="input"
              value={form.arms}
              onChange={(e) => setForm({ ...form, arms: e.target.value })}
            />
          </div>

          <div className="field full">
            <label>Notes</label>
            <input
              className="input"
              placeholder="Energy levels, PR highlights, or observations..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="field full flex-row" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            {editingId && (
              <button type="button" className="btn" onClick={cancelEdit}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> {editingId ? 'Save Changes' : 'Save Progress'}
            </button>
          </div>
        </form>
      </SpotlightCard>

      <div className="grid-2">
        <SpotlightCard>
          <h2 className="section-title" style={{ marginBottom: '0.8rem' }}>
            Body Weight History
          </h2>
          <LineChart data={weightSeries} unit={weightLabel(units)} />
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)">
          <h2 className="section-title" style={{ marginBottom: '0.8rem' }}>
            Strength Lifting Max Trend
          </h2>
          <LineChart data={liftingSeries} color="var(--accent-2)" unit={weightLabel(units)} />
        </SpotlightCard>
      </div>

      <SpotlightCard tilt={false}>
        <h2 className="section-title" style={{ marginBottom: '0.8rem' }}>
          Progress History Log
        </h2>
        {entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1.8rem' }}>
            <TrendingUp size={28} color="var(--accent)" style={{ marginBottom: '0.4rem' }} />
            <p className="muted">No measurements logged yet.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Weight</th>
                  <th>Body Fat</th>
                  <th>Waist</th>
                  <th>Chest</th>
                  <th>Arms</th>
                  <th>5K Run</th>
                  <th>Lift PR</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((p) => (
                  <tr key={p._id}>
                    <td className="mono muted">{new Date(p.date).toLocaleDateString()}</td>
                    <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                      {formatWeight(p.weightKg, units)}
                    </td>
                    <td className="mono">{p.bodyFatPercent != null ? `${p.bodyFatPercent}%` : '—'}</td>
                    <td className="mono">{formatLength(p.waistCm, units)}</td>
                    <td className="mono">{formatLength(p.chestCm, units)}</td>
                    <td className="mono">{formatLength(p.armsCm, units)}</td>
                    <td className="mono">{p.runTimeMinutes != null ? `${p.runTimeMinutes} min` : '—'}</td>
                    <td className="mono">{p.liftingMaxKg != null ? formatWeight(p.liftingMaxKg, units) : '—'}</td>
                    <td>
                      <div className="flex-row" style={{ gap: '0.35rem', flexWrap: 'nowrap' }}>
                        <button className="btn btn-sm" onClick={() => startEdit(p)} aria-label="Edit">
                          <Edit2 size={13} />
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p._id)} aria-label="Delete">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SpotlightCard>
    </>
  );
}
