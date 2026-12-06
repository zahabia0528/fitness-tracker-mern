import React, { useEffect, useState } from 'react';
import { Dumbbell, Edit2, Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { convertWeightValue, formatWeight, todayLocal, weightInputToKg, weightLabel } from '../utils/units';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';

const CATEGORIES = ['all', 'strength', 'cardio', 'flexibility', 'hiit', 'sports'];

const getEmptyForm = () => ({
  title: '',
  category: 'strength',
  tags: '',
  date: todayLocal(),
  durationMinutes: 40,
  caloriesBurned: 300,
  notes: '',
  exercises: [{ name: '', sets: 3, reps: 10, weight: 0, notes: '' }],
});

export default function Workouts() {
  const { units } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(getEmptyForm);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function loadWorkouts() {
    try {
      const qs = new URLSearchParams({ category, search, sort }).toString();
      const list = await apiRequest(`/workouts?${qs}`);
      setWorkouts(list);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadWorkouts();
  }, [category, search, sort]);

  function openNew() {
    setEditingId(null);
    setForm(getEmptyForm());
    setShowForm(true);
    setError('');
  }

  function openEdit(w) {
    setEditingId(w._id);
    setForm({
      title: w.title,
      category: w.category,
      tags: (w.tags || []).join(', '),
      date: new Date(w.date).toISOString().slice(0, 10),
      durationMinutes: w.durationMinutes,
      caloriesBurned: w.caloriesBurned,
      notes: w.notes || '',
      exercises: w.exercises?.length
        ? w.exercises.map((ex) => ({
            ...ex,
            weight: convertWeightValue(ex.weight, units),
          }))
        : [{ name: '', sets: 3, reps: 10, weight: 0, notes: '' }],
    });
    setShowForm(true);
    setError('');
  }

  function updateExercise(index, field, value) {
    setForm((prev) => {
      const next = [...prev.exercises];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, exercises: next };
    });
  }

  function addExerciseRow() {
    setForm((prev) => ({
      ...prev,
      exercises: [...prev.exercises, { name: '', sets: 3, reps: 10, weight: 0, notes: '' }],
    }));
  }

  function removeExerciseRow(index) {
    setForm((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const payload = {
        ...form,
        exercises: form.exercises
          .filter((ex) => ex.name.trim())
          .map((ex) => ({
            name: ex.name.trim(),
            sets: Number(ex.sets) || 0,
            reps: Number(ex.reps) || 0,
            weight: Number(weightInputToKg(ex.weight, units)) || 0,
            notes: ex.notes || '',
          })),
      };

      if (editingId) {
        await apiRequest(`/workouts/${editingId}`, { method: 'PUT', body: payload });
        setMsg('Workout updated successfully.');
      } else {
        await apiRequest('/workouts', { method: 'POST', body: payload });
        setMsg('Workout routine logged!');
      }
      setShowForm(false);
      setEditingId(null);
      loadWorkouts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this workout routine?')) return;
    try {
      await apiRequest(`/workouts/${id}`, { method: 'DELETE' });
      setWorkouts((prev) => prev.filter((w) => w._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-banner">
        <img src="/images/workout-strength.jpg" alt="Sunlit minimalist strength training setup" />
        <div className="page-banner-overlay">
          <div>
            <h1 className="page-title">
              <BlurText text="Workout Tracker" />
            </h1>
            <p className="muted">Create, organize, categorize, and track your training routines.</p>
          </div>
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={16} /> New Workout
          </button>
        </div>
      </div>

      {msg && <div className="alert-box alert-success">{msg}</div>}
      {error && <div className="alert-box alert-error">{error}</div>}

      {/* MotionSites-inspired Pill Filter Bar */}
      <div className="flex-between">
        <div className="pill-bar" role="tablist" aria-label="Filter by workout category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <input
            className="input filter-input"
            placeholder="Search workouts or exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select filter-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="duration">Longest Duration</option>
            <option value="calories">Most Calories</option>
          </select>
        </div>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <SpotlightCard>
          <div className="flex-between" style={{ marginBottom: '1rem' }}>
            <h2 className="section-title">{editingId ? 'Edit Workout Routine' : 'Log New Workout Routine'}</h2>
            <button className="btn btn-icon" onClick={() => setShowForm(false)} aria-label="Close form">
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="field">
              <label>Workout Title</label>
              <input
                className="input"
                required
                placeholder="e.g. Upper Body Strength"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.filter((c) => c !== 'all').map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>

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
              <label>Tags (comma-separated)</label>
              <input
                className="input"
                placeholder="push, chest, gym"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Duration (minutes)</label>
              <input
                type="number"
                min="1"
                className="input"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Calories Burned (kcal)</label>
              <input
                type="number"
                min="0"
                className="input"
                value={form.caloriesBurned}
                onChange={(e) => setForm({ ...form, caloriesBurned: e.target.value })}
              />
            </div>

            {/* Dynamic Exercises Section */}
            <div className="field full">
              <div className="flex-between" style={{ marginBottom: '0.4rem' }}>
                <label>Exercises (Name, Sets, Reps, Weight in {weightLabel(units)})</label>
                <button type="button" className="btn btn-sm" onClick={addExerciseRow}>
                  <Plus size={14} /> Add Exercise
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {form.exercises.map((ex, idx) => (
                  <div key={idx} className="exercise-row">
                    <input
                      className="input"
                      placeholder="Exercise (e.g. Bench Press)"
                      value={ex.name}
                      onChange={(e) => updateExercise(idx, 'name', e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      className="input"
                      placeholder="Sets"
                      value={ex.sets}
                      onChange={(e) => updateExercise(idx, 'sets', e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      className="input"
                      placeholder="Reps"
                      value={ex.reps}
                      onChange={(e) => updateExercise(idx, 'reps', e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      className="input"
                      placeholder={weightLabel(units)}
                      value={ex.weight}
                      onChange={(e) => updateExercise(idx, 'weight', e.target.value)}
                    />
                    <input
                      className="input"
                      placeholder="Notes"
                      value={ex.notes}
                      onChange={(e) => updateExercise(idx, 'notes', e.target.value)}
                    />
                    {form.exercises.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-icon btn-danger"
                        onClick={() => removeExerciseRow(idx)}
                        aria-label="Remove exercise"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="field full">
              <label>Workout Notes</label>
              <textarea
                className="textarea"
                placeholder="How did the session feel?"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="field full flex-row" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save Changes' : 'Save Workout'}
              </button>
            </div>
          </form>
        </SpotlightCard>
      )}

      {/* 3-Column Bento Workout Cards */}
      {workouts.length === 0 ? (
        <SpotlightCard style={{ textAlign: 'center', padding: '2.5rem' }}>
          <Dumbbell size={32} color="var(--accent)" style={{ marginBottom: '0.6rem' }} />
          <h3 className="section-title">No workouts found</h3>
          <p className="muted" style={{ marginBottom: '1rem' }}>
            Click &quot;New Workout&quot; to log your first routine.
          </p>
        </SpotlightCard>
      ) : (
        <div className="grid-3">
          {workouts.map((w) => (
            <SpotlightCard key={w._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="flex-between">
                <span className="tag">{w.category}</span>
                <span className="muted mono" style={{ fontSize: '0.76rem' }}>
                  {new Date(w.date).toLocaleDateString()}
                </span>
              </div>

              <div>
                <h3 className="section-title">{w.title}</h3>
                <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.2rem' }}>
                  {w.durationMinutes} min • {w.caloriesBurned} kcal burned
                </div>
              </div>

              {w.exercises?.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem' }}>
                  {w.exercises.map((ex, i) => (
                    <div key={i} className="flex-between" style={{ padding: '0.32rem 0.5rem', background: 'var(--bg-elevated)', borderRadius: 8 }}>
                      <span>{ex.name}</span>
                      <span className="mono muted">
                        {ex.sets}×{ex.reps} {ex.weight > 0 ? `@ ${formatWeight(ex.weight, units)}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {w.tags?.length > 0 && (
                <div className="flex-row" style={{ gap: '0.35rem' }}>
                  {w.tags.map((t) => (
                    <span key={t} className="tag tag-muted">
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              {w.notes && <p className="muted" style={{ fontSize: '0.8rem' }}>{w.notes}</p>}

              <div className="flex-row" style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
                <button className="btn btn-sm" onClick={() => openEdit(w)}>
                  <Edit2 size={13} /> Edit
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(w._id)}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}
    </>
  );
}
