import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { convertWeightValue, formatWeight, weightLabel } from '../utils/units';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import DonutChart from '../components/charts/DonutChart';

export default function Analytics() {
  const { user, units } = useAuth();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('workout');
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/dashboard')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert-box alert-error">{error}</div>;
  if (!data) return <p className="muted">Crunching your workout and nutrition analytics...</p>;

  const { analytics } = data;
  const calGoal = user?.preferences?.dailyCalorieGoal || 2200;

  const liftingData = (analytics.liftingProgress || []).map((item) => ({
    label: item.label,
    value: convertWeightValue(item.maxWeightKg, units),
  }));

  const freqData = (analytics.weeklyFrequency || []).map((d) => ({
    label: d.label,
    value: d.workouts,
  }));

  const categoryData = Object.entries(analytics.categoryCounts || {}).map(([key, val]) => ({
    label: key.charAt(0).toUpperCase() + key.slice(1),
    value: val,
  }));

  const calTrendData = (analytics.dailyNutritionTrend || []).map((d) => ({
    label: d.label,
    value: d.calories,
  }));

  const mealSplitData = Object.entries(analytics.mealTypeTotals || {}).map(([key, val]) => ({
    label: key.charAt(0).toUpperCase() + key.slice(1),
    value: val,
  }));

  return (
    <>
      <div className="flex-between">
        <div>
          <h1 className="page-title">
            <BlurText text="Data Visualization & Analytics" />
          </h1>
          <p className="muted">Deep visual insights across your workouts, lifting strength, and nutrition.</p>
        </div>

        <div className="pill-bar">
          <button className={`pill ${tab === 'workout' ? 'active' : ''}`} onClick={() => setTab('workout')}>
            Workout Analytics
          </button>
          <button className={`pill ${tab === 'nutrition' ? 'active' : ''}`} onClick={() => setTab('nutrition')}>
            Nutrition Analytics
          </button>
        </div>
      </div>

      {tab === 'workout' ? (
        <>
          <div className="grid-2">
            <SpotlightCard>
              <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                Lifting Weight Progression ({weightLabel(units)})
              </h2>
              <LineChart data={liftingData} unit={weightLabel(units)} />
            </SpotlightCard>

            <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)">
              <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                7-Day Workout Frequency
              </h2>
              <BarChart data={freqData} color="var(--accent-2)" unit="sessions" />
            </SpotlightCard>
          </div>

          <div className="grid-2">
            <SpotlightCard>
              <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                Workouts by Category
              </h2>
              <BarChart data={categoryData} unit="workouts" />
            </SpotlightCard>

            <SpotlightCard>
              <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                Exercise History &amp; Personal Bests
              </h2>
              {analytics.exerciseHistory?.length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Exercise</th>
                        <th>Sessions</th>
                        <th>Best Weight</th>
                        <th>Total Sets</th>
                        <th>Total Reps</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.exerciseHistory.map((ex) => (
                        <tr key={ex.name}>
                          <td style={{ fontWeight: 600 }}>{ex.name}</td>
                          <td className="mono">{ex.sessions}</td>
                          <td className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                            {ex.bestWeightKg > 0 ? formatWeight(ex.bestWeightKg, units) : 'Bodyweight'}
                          </td>
                          <td className="mono">{ex.totalSets}</td>
                          <td className="mono">{ex.totalReps}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="muted">Log workouts with exercises to build your exercise history table.</p>
              )}
            </SpotlightCard>
          </div>
        </>
      ) : (
        <>
          <div className="grid-2">
            <SpotlightCard>
              <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                <h2 className="section-title">Daily Calorie Consumption (7 Days)</h2>
                <span className="tag tag-violet">Goal: {calGoal} kcal</span>
              </div>
              <BarChart data={calTrendData} unit="kcal" goalLine={calGoal} />
            </SpotlightCard>

            <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)">
              <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                Macronutrient Distribution
              </h2>
              <DonutChart
                protein={analytics.macroTotals?.protein || 0}
                carbs={analytics.macroTotals?.carbs || 0}
                fat={analytics.macroTotals?.fat || 0}
              />
            </SpotlightCard>
          </div>

          <SpotlightCard>
            <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
              Calories by Meal Type
            </h2>
            <BarChart data={mealSplitData} color="var(--accent-2)" unit="kcal" />
          </SpotlightCard>
        </>
      )}
    </>
  );
}
