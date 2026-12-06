import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Dumbbell, Flame, Plus, Scale, Utensils } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { convertWeightValue, weightLabel } from '../utils/units';
import BlurText from '../components/ui/BlurText';
import CountUp from '../components/ui/CountUp';
import SpotlightCard from '../components/ui/SpotlightCard';
import AnimatedList from '../components/ui/AnimatedList';
import LineChart from '../components/charts/LineChart';
import DonutChart from '../components/charts/DonutChart';

export default function Dashboard() {
  const { user, units } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/dashboard')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert-box alert-error">{error}</div>;
  if (!data) return <p className="muted">Loading personalized dashboard...</p>;

  const { kpis, recentWorkouts, todaysMeals, recentNotifications, activeReminders, analytics } = data;
  const calorieGoal = user?.preferences?.dailyCalorieGoal || 2200;
  const calPct = Math.min(100, Math.round((kpis.todayCalories / calorieGoal) * 100));

  const weightChartData = (analytics.weightHistory || []).map((p) => ({
    label: p.label,
    value: convertWeightValue(p.weightKg, units),
  }));

  return (
    <>
      <div className="flex-between">
        <div>
          <h1 className="page-title">
            <BlurText text={`Welcome back, ${user?.name?.split(' ')[0] || 'Athlete'}`} />
          </h1>
          <p className="muted">Here is your live workout, nutrition, and body progress snapshot.</p>
        </div>

        <div className="flex-row">
          <Link to="/workouts" className="btn btn-primary btn-sm">
            <Plus size={15} /> Log Workout
          </Link>
          <Link to="/nutrition" className="btn btn-sm">
            <Utensils size={15} /> Log Meal
          </Link>
          <Link to="/progress" className="btn btn-sm">
            <Scale size={15} /> Record Weight
          </Link>
        </div>
      </div>

      {/* Unsloth-inspired Top Daily Goal Meter */}
      <SpotlightCard>
        <div className="flex-between" style={{ marginBottom: '0.55rem' }}>
          <div className="flex-row">
            <span className="section-title">Daily Calorie Budget</span>
            <span className="tag">{calPct}% of goal</span>
          </div>
          <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 700 }}>
            {kpis.todayCalories} / {calorieGoal} kcal
          </span>
        </div>
        <div className="meter-track">
          <div className="meter-fill" style={{ width: `${calPct}%` }} />
        </div>
      </SpotlightCard>

      {/* 4 KPI Spotlight Cards with CountUp */}
      <div className="grid-4">
        <SpotlightCard>
          <div className="flex-between">
            <span className="muted">Total Workouts</span>
            <Dumbbell size={18} color="var(--accent)" />
          </div>
          <div className="kpi-value" style={{ marginTop: '0.45rem' }}>
            <CountUp to={kpis.totalWorkouts} />
          </div>
          <div className="muted" style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>
            {kpis.weeklyWorkouts} logged in last 7 days
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)">
          <div className="flex-between">
            <span className="muted">Today&apos;s Intake</span>
            <Flame size={18} color="var(--accent-2)" />
          </div>
          <div className="kpi-value" style={{ marginTop: '0.45rem' }}>
            <CountUp to={kpis.todayCalories} suffix=" kcal" />
          </div>
          <div className="muted" style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>
            Protein: {Math.round(kpis.todayProtein)}g today
          </div>
        </SpotlightCard>

        <SpotlightCard>
          <div className="flex-between">
            <span className="muted">Current Weight</span>
            <Scale size={18} color="var(--accent)" />
          </div>
          <div className="kpi-value" style={{ marginTop: '0.45rem' }}>
            {kpis.latestWeightKg ? (
              <CountUp
                to={convertWeightValue(kpis.latestWeightKg, units)}
                decimals={1}
                suffix={` ${weightLabel(units)}`}
              />
            ) : (
              '—'
            )}
          </div>
          <div className="muted" style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>
            Goal: {convertWeightValue(user?.preferences?.targetWeightKg || 70, units)} {weightLabel(units)}
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(251, 191, 36, 0.16)">
          <div className="flex-between">
            <span className="muted">Active Alerts</span>
            <Bell size={18} color="var(--warn)" />
          </div>
          <div className="kpi-value" style={{ marginTop: '0.45rem' }}>
            <CountUp to={kpis.activeReminders} />
          </div>
          <div className="muted" style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>
            {kpis.unreadNotifications} unread notifications
          </div>
        </SpotlightCard>
      </div>

      {/* Main Bento Grid */}
      <div className="grid-2">
        <SpotlightCard>
          <div className="flex-between" style={{ marginBottom: '0.9rem' }}>
            <h2 className="section-title">Recent Workouts</h2>
            <Link to="/workouts" className="muted" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              View all →
            </Link>
          </div>
          <AnimatedList
            items={recentWorkouts}
            emptyText="No workouts logged yet. Click 'Log Workout' to get started!"
            renderItem={(w) => (
              <>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{w.title}</div>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>
                    {new Date(w.date).toLocaleDateString()} • {w.durationMinutes} min • {w.exercises?.length || 0}{' '}
                    {(w.exercises?.length || 0) === 1 ? 'exercise' : 'exercises'}
                  </div>
                </div>
                <span className="tag">{w.category}</span>
              </>
            )}
          />
        </SpotlightCard>

        <SpotlightCard>
          <div className="flex-between" style={{ marginBottom: '0.9rem' }}>
            <h2 className="section-title">Today&apos;s Macronutrients</h2>
            <Link to="/nutrition" className="muted" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Log meals →
            </Link>
          </div>
          <DonutChart protein={kpis.todayProtein} carbs={kpis.todayCarbs} fat={kpis.todayFat} />
          {todaysMeals.length > 0 && (
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {todaysMeals.slice(0, 3).map((m) => (
                <div key={m._id} className="flex-between" style={{ fontSize: '0.84rem' }}>
                  <span>
                    <strong>{m.foodName}</strong> <span className="muted">({m.mealType})</span>
                  </span>
                  <span className="mono">{m.calories} kcal</span>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>

      <div className="grid-2">
        <SpotlightCard>
          <div className="flex-between" style={{ marginBottom: '0.8rem' }}>
            <h2 className="section-title">Weight Progress Trend</h2>
            <Link to="/progress" className="muted" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Update →
            </Link>
          </div>
          <LineChart data={weightChartData} unit={weightLabel(units)} />
        </SpotlightCard>

        <SpotlightCard>
          <div className="flex-between" style={{ marginBottom: '0.8rem' }}>
            <h2 className="section-title">Activity Feed &amp; Reminders</h2>
            <Link to="/alerts" className="muted" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Manage →
            </Link>
          </div>
          <AnimatedList
            items={recentNotifications}
            emptyText="No recent notifications yet."
            renderItem={(n) => (
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{n.title}</div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>{n.message}</div>
              </div>
            )}
          />
          {activeReminders.length > 0 && (
            <div style={{ marginTop: '0.9rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
              <div className="muted" style={{ fontSize: '0.76rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                UPCOMING REMINDERS
              </div>
              {activeReminders.slice(0, 3).map((r) => (
                <div key={r._id} className="flex-between" style={{ fontSize: '0.84rem', padding: '0.2rem 0' }}>
                  <span>{r.title}</span>
                  <span className="tag tag-violet mono">{r.time}</span>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>
    </>
  );
}
