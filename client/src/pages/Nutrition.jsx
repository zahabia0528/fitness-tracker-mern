import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, Utensils, X } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { todayLocal } from '../utils/units';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';
import CountUp from '../components/ui/CountUp';

const MEALS = ['all', 'breakfast', 'lunch', 'dinner', 'snacks'];

const getEmptyMeal = () => ({
  mealType: 'breakfast',
  foodName: '',
  quantity: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  date: todayLocal(),
  notes: '',
});

export default function Nutrition() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [mealType, setMealType] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(getEmptyMeal);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function loadEntries() {
    try {
      const params = { mealType, search };
      if (selectedDate) params.date = selectedDate;
      const list = await apiRequest(`/nutrition?${new URLSearchParams(params).toString()}`);
      setEntries(list);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadEntries();
  }, [mealType, search, selectedDate]);

  const totals = entries.reduce(
    (acc, item) => ({
      calories: acc.calories + (item.calories || 0),
      protein: acc.protein + (item.protein || 0),
      carbs: acc.carbs + (item.carbs || 0),
      fat: acc.fat + (item.fat || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const calGoal = user?.preferences?.dailyCalorieGoal || 2200;
  const pct = Math.min(100, Math.round((totals.calories / calGoal) * 100));

  function openNew() {
    setEditingId(null);
    setForm(getEmptyMeal());
    setShowForm(true);
    setError('');
  }

  function openEdit(item) {
    setEditingId(item._id);
    setForm({
      mealType: item.mealType,
      foodName: item.foodName,
      quantity: item.quantity,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      date: new Date(item.date).toISOString().slice(0, 10),
      notes: item.notes || '',
    });
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      if (editingId) {
        await apiRequest(`/nutrition/${editingId}`, { method: 'PUT', body: form });
        setMsg('Nutrition log updated.');
      } else {
        await apiRequest('/nutrition', { method: 'POST', body: form });
        setMsg('Meal logged successfully!');
      }
      setShowForm(false);
      setEditingId(null);
      loadEntries();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this meal entry?')) return;
    try {
      await apiRequest(`/nutrition/${id}`, { method: 'DELETE' });
      setEntries((prev) => prev.filter((e) => e._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-banner">
        <img src="/images/nutrition-halal.jpg" alt="Fresh halal healthy meal prep bowls" />
        <div className="page-banner-overlay">
          <div>
            <h1 className="page-title">
              <BlurText text="Nutrition Tracker" />
            </h1>
            <p className="muted">Log meals with calories and macronutrients (protein, carbs, fat).</p>
          </div>
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={16} /> Log Meal
          </button>
        </div>
      </div>

      {msg && <div className="alert-box alert-success">{msg}</div>}
      {error && <div className="alert-box alert-error">{error}</div>}

      {/* Summary KPIs */}
      <div className="grid-4">
        <SpotlightCard>
          <div className="muted">Filtered Calories</div>
          <div className="kpi-value" style={{ color: 'var(--accent)', marginTop: '0.3rem' }}>
            <CountUp to={totals.calories} suffix=" kcal" />
          </div>
          <div className="meter-track" style={{ marginTop: '0.6rem' }}>
            <div className="meter-fill" style={{ width: `${pct}%` }} />
          </div>
        </SpotlightCard>
        <SpotlightCard>
          <div className="muted">Protein</div>
          <div className="kpi-value" style={{ marginTop: '0.3rem' }}>
            <CountUp to={totals.protein} suffix="g" />
          </div>
        </SpotlightCard>
        <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)">
          <div className="muted">Carbohydrates</div>
          <div className="kpi-value" style={{ color: 'var(--accent-2)', marginTop: '0.3rem' }}>
            <CountUp to={totals.carbs} suffix="g" />
          </div>
        </SpotlightCard>
        <SpotlightCard spotlightColor="rgba(251, 191, 36, 0.15)">
          <div className="muted">Fats</div>
          <div className="kpi-value" style={{ color: 'var(--warn)', marginTop: '0.3rem' }}>
            <CountUp to={totals.fat} suffix="g" />
          </div>
        </SpotlightCard>
      </div>

      {/* Filters */}
      <div className="flex-between">
        <div className="pill-bar">
          {MEALS.map((m) => (
            <button key={m} className={`pill ${mealType === m ? 'active' : ''}`} onClick={() => setMealType(m)}>
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <input
            className="input filter-input"
            placeholder="Search food item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input
            type="date"
            className="input filter-select"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          {selectedDate && (
            <button className="btn btn-sm" onClick={() => setSelectedDate('')}>
              All Dates
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <SpotlightCard>
          <div className="flex-between" style={{ marginBottom: '1rem' }}>
            <h2 className="section-title">{editingId ? 'Edit Meal Entry' : 'Add Meal Entry'}</h2>
            <button className="btn btn-icon" onClick={() => setShowForm(false)} aria-label="Close">
              <X size={16} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="field">
              <label>Meal Type</label>
              <select
                className="select"
                value={form.mealType}
                onChange={(e) => setForm({ ...form, mealType: e.target.value })}
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snacks">Snacks</option>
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
              <label>Food Item</label>
              <input
                className="input"
                required
                placeholder="e.g. Oats with Banana & Whey"
                value={form.foodName}
                onChange={(e) => setForm({ ...form, foodName: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Quantity / Serving</label>
              <input
                className="input"
                required
                placeholder="e.g. 1 bowl / 200g"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Calories (kcal)</label>
              <input
                type="number"
                min="0"
                required
                className="input"
                value={form.calories}
                onChange={(e) => setForm({ ...form, calories: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Protein (g)</label>
              <input
                type="number"
                min="0"
                className="input"
                value={form.protein}
                onChange={(e) => setForm({ ...form, protein: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Carbs (g)</label>
              <input
                type="number"
                min="0"
                className="input"
                value={form.carbs}
                onChange={(e) => setForm({ ...form, carbs: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Fat (g)</label>
              <input
                type="number"
                min="0"
                className="input"
                value={form.fat}
                onChange={(e) => setForm({ ...form, fat: e.target.value })}
              />
            </div>

            <div className="field full flex-row" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save Changes' : 'Add Meal'}
              </button>
            </div>
          </form>
        </SpotlightCard>
      )}

      <SpotlightCard tilt={false}>
        {entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <Utensils size={28} color="var(--accent)" style={{ marginBottom: '0.5rem' }} />
            <p className="muted">No nutrition logs yet. Click &quot;Log Meal&quot; to add your daily food intake.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Meal</th>
                  <th>Food Item</th>
                  <th>Qty</th>
                  <th>Calories</th>
                  <th>P / C / F (g)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((item) => (
                  <tr key={item._id}>
                    <td className="mono muted">{new Date(item.date).toLocaleDateString()}</td>
                    <td>
                      <span className="tag">{item.mealType}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{item.foodName}</td>
                    <td className="muted">{item.quantity}</td>
                    <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                      {item.calories} kcal
                    </td>
                    <td className="mono muted">
                      {item.protein}g / {item.carbs}g / {item.fat}g
                    </td>
                    <td>
                      <div className="flex-row" style={{ gap: '0.35rem' }}>
                        <button className="btn btn-sm" onClick={() => openEdit(item)} aria-label="Edit meal">
                          <Edit2 size={13} />
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(item._id)} aria-label="Delete meal">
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
