import React, { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { downloadCSV } from '../utils/exportUtils';
import { formatWeight } from '../utils/units';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';

export default function Reports() {
  const { user, units } = useAuth();
  const [range, setRange] = useState('30');
  const [workouts, setWorkouts] = useState([]);
  const [nutrition, setNutrition] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReportData() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (range !== 'all') {
          const from = new Date();
          from.setDate(from.getDate() - Number(range));
          const localFrom = `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, '0')}-${String(from.getDate()).padStart(2, '0')}`;
          params.set('from', localFrom);
        }
        const qs = params.toString() ? `?${params.toString()}` : '';
        const [w, n, p] = await Promise.all([
          apiRequest(`/workouts${qs}`),
          apiRequest(`/nutrition${qs}`),
          apiRequest(`/progress${qs}`),
        ]);
        setWorkouts(w);
        setNutrition(n);
        setProgress(p);
      } finally {
        setLoading(false);
      }
    }
    loadReportData();
  }, [range]);

  const totalBurned = workouts.reduce((s, w) => s + (w.caloriesBurned || 0), 0);
  const totalMinutes = workouts.reduce((s, w) => s + (w.durationMinutes || 0), 0);
  const totalIntake = nutrition.reduce((s, n) => s + (n.calories || 0), 0);
  const totalProtein = nutrition.reduce((s, n) => s + (n.protein || 0), 0);

  function exportWorkoutsCSV() {
    downloadCSV(
      `pulsefit-workouts-${range}d.csv`,
      ['Date', 'Title', 'Category', 'Duration (min)', 'Calories Burned', 'Exercises', 'Tags'],
      workouts.map((w) => [
        new Date(w.date).toISOString().slice(0, 10),
        w.title,
        w.category,
        w.durationMinutes,
        w.caloriesBurned,
        (w.exercises || []).map((e) => `${e.name} ${e.sets}x${e.reps}`).join('; '),
        (w.tags || []).join('; '),
      ])
    );
  }

  function exportNutritionCSV() {
    downloadCSV(
      `pulsefit-nutrition-${range}d.csv`,
      ['Date', 'Meal Type', 'Food Name', 'Quantity', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)'],
      nutrition.map((n) => [
        new Date(n.date).toISOString().slice(0, 10),
        n.mealType,
        n.foodName,
        n.quantity,
        n.calories,
        n.protein,
        n.carbs,
        n.fat,
      ])
    );
  }

  function exportProgressCSV() {
    downloadCSV(
      `pulsefit-progress-${range}d.csv`,
      ['Date', 'Weight (kg)', 'Body Fat (%)', 'Waist (cm)', 'Chest (cm)', 'Arms (cm)', '5K Run (min)', 'Lift Max (kg)'],
      progress.map((p) => [
        new Date(p.date).toISOString().slice(0, 10),
        p.weightKg,
        p.bodyFatPercent ?? '',
        p.waistCm ?? '',
        p.chestCm ?? '',
        p.armsCm ?? '',
        p.runTimeMinutes ?? '',
        p.liftingMaxKg ?? '',
      ])
    );
  }

  return (
    <>
      <div className="flex-between no-print">
        <div>
          <h1 className="page-title">
            <BlurText text="Reports & Export" />
          </h1>
          <p className="muted">Generate printable PDF reports or download raw CSV spreadsheets.</p>
        </div>

        <div className="pill-bar">
          {[
            { id: '7', label: 'Last 7 Days' },
            { id: '30', label: 'Last 30 Days' },
            { id: 'all', label: 'All Time' },
          ].map((opt) => (
            <button key={opt.id} className={`pill ${range === opt.id ? 'active' : ''}`} onClick={() => setRange(opt.id)}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Export Action Buttons */}
      <SpotlightCard className="no-print">
        <div className="flex-between">
          <div>
            <h2 className="section-title">Export Formats</h2>
            <p className="muted" style={{ fontSize: '0.82rem' }}>
              Download CSV files for Excel/Sheets or save a clean PDF report via Print.
            </p>
          </div>
          <div className="flex-row">
            <button className="btn btn-sm" onClick={exportWorkoutsCSV}>
              <Download size={14} /> Workouts CSV
            </button>
            <button className="btn btn-sm" onClick={exportNutritionCSV}>
              <Download size={14} /> Nutrition CSV
            </button>
            <button className="btn btn-sm" onClick={exportProgressCSV}>
              <Download size={14} /> Progress CSV
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
              <Printer size={14} /> Export / Print PDF
            </button>
          </div>
        </div>
      </SpotlightCard>

      {/* Printable Report Document */}
      <SpotlightCard tilt={false} style={{ padding: '1.75rem' }}>
        <div className="flex-between" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)', marginBottom: '1.2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>PulseFit Fitness &amp; Nutrition Report</h2>
            <p className="muted">
              Athlete: <strong>{user?.name}</strong> (@{user?.username}) • Period:{' '}
              {range === 'all' ? 'All Time' : `Last ${range} Days`}
            </p>
          </div>
          <div className="mono muted" style={{ fontSize: '0.8rem' }}>
            Generated: {new Date().toLocaleDateString()}
          </div>
        </div>

        {loading ? (
          <p className="muted">Preparing report...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="grid-4">
              <div>
                <div className="muted">Workouts Completed</div>
                <div className="kpi-value mono">{workouts.length}</div>
              </div>
              <div>
                <div className="muted">Active Minutes</div>
                <div className="kpi-value mono">{totalMinutes}m</div>
              </div>
              <div>
                <div className="muted">Calories Burned</div>
                <div className="kpi-value mono">{totalBurned}</div>
              </div>
              <div>
                <div className="muted">Logged Intake / Protein</div>
                <div className="kpi-value mono" style={{ fontSize: '1.3rem' }}>
                  {totalIntake} kcal / {Math.round(totalProtein)}g
                </div>
              </div>
            </div>

            <div>
              <h3 className="section-title" style={{ marginBottom: '0.5rem' }}>
                Workout Summary ({workouts.length})
              </h3>
              {workouts.length === 0 ? (
                <p className="muted">No workouts in selected range.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Routine</th>
                        <th>Category</th>
                        <th>Duration</th>
                        <th>Calories</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workouts.map((w) => (
                        <tr key={w._id}>
                          <td className="mono">{new Date(w.date).toLocaleDateString()}</td>
                          <td>{w.title}</td>
                          <td>{w.category}</td>
                          <td className="mono">{w.durationMinutes} min</td>
                          <td className="mono">{w.caloriesBurned} kcal</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div>
              <h3 className="section-title" style={{ marginBottom: '0.5rem' }}>
                Progress Summary ({progress.length})
              </h3>
              {progress.length === 0 ? (
                <p className="muted">No progress snapshots in selected range.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Weight</th>
                        <th>Body Fat</th>
                        <th>5K Run</th>
                        <th>Top Lift</th>
                      </tr>
                    </thead>
                    <tbody>
                      {progress.map((p) => (
                        <tr key={p._id}>
                          <td className="mono">{new Date(p.date).toLocaleDateString()}</td>
                          <td className="mono">{formatWeight(p.weightKg, units)}</td>
                          <td className="mono">{p.bodyFatPercent != null ? `${p.bodyFatPercent}%` : '—'}</td>
                          <td className="mono">{p.runTimeMinutes != null ? `${p.runTimeMinutes} min` : '—'}</td>
                          <td className="mono">{p.liftingMaxKg != null ? formatWeight(p.liftingMaxKg, units) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </SpotlightCard>
    </>
  );
}
