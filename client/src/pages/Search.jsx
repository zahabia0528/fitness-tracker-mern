import React, { useEffect, useState } from 'react';
import { Search as SearchIcon, UserCheck, UserPlus } from 'lucide-react';
import { apiRequest } from '../utils/api';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';

export default function Search() {
  const [scope, setScope] = useState('workouts');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  async function runSearch() {
    setLoading(true);
    try {
      if (scope === 'workouts') {
        const qs = new URLSearchParams({ search: query, category: filter }).toString();
        setResults(await apiRequest(`/workouts?${qs}`));
      } else if (scope === 'nutrition') {
        const qs = new URLSearchParams({ search: query, mealType: filter }).toString();
        setResults(await apiRequest(`/nutrition?${qs}`));
      } else {
        const qs = new URLSearchParams({ q: query }).toString();
        setResults(await apiRequest(`/users/search?${qs}`));
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runSearch();
  }, [scope, filter]);

  async function toggleFollow(userId) {
    try {
      const res = await apiRequest(`/users/${userId}/follow`, { method: 'POST' });
      setResults((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, isFollowing: res.isFollowing, followersCount: res.followersCount } : u
        )
      );
    } catch {
      // ignore
    }
  }

  function handleScopeChange(nextScope) {
    setScope(nextScope);
    setFilter('all');
  }

  return (
    <>
      <div>
        <h1 className="page-title">
          <BlurText text="Search & Community" />
        </h1>
        <p className="muted">Filter your workouts, search nutrition entries, or discover public athletes.</p>
      </div>

      <SpotlightCard>
        <div className="flex-between" style={{ gap: '0.9rem' }}>
          <div className="pill-bar">
            <button className={`pill ${scope === 'workouts' ? 'active' : ''}`} onClick={() => handleScopeChange('workouts')}>
              Workouts
            </button>
            <button className={`pill ${scope === 'nutrition' ? 'active' : ''}`} onClick={() => handleScopeChange('nutrition')}>
              Nutrition
            </button>
            <button className={`pill ${scope === 'users' ? 'active' : ''}`} onClick={() => handleScopeChange('users')}>
              People
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch();
            }}
            className="filter-controls"
            style={{ flex: 1, justifyContent: 'flex-end' }}
          >
            <input
              className="input filter-input"
              style={{ maxWidth: 320 }}
              placeholder={
                scope === 'workouts'
                  ? 'Search workouts, exercises, tags...'
                  : scope === 'nutrition'
                  ? 'Search foods or notes...'
                  : 'Search public users by name or @username...'
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            {scope === 'workouts' && (
              <select className="select filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All Types</option>
                <option value="strength">Strength</option>
                <option value="cardio">Cardio</option>
                <option value="hiit">HIIT</option>
                <option value="flexibility">Flexibility</option>
                <option value="sports">Sports</option>
              </select>
            )}

            {scope === 'nutrition' && (
              <select className="select filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All Meals</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snacks">Snacks</option>
              </select>
            )}

            <button type="submit" className="btn btn-primary">
              <SearchIcon size={15} /> Search
            </button>
          </form>
        </div>
      </SpotlightCard>

      {loading ? (
        <p className="muted">Searching...</p>
      ) : results.length === 0 ? (
        <SpotlightCard style={{ textAlign: 'center', padding: '2rem' }}>
          <p className="muted">No matching {scope} found. Try a broader filter.</p>
        </SpotlightCard>
      ) : (
        <div className="grid-3">
          {scope === 'workouts' &&
            results.map((w) => (
              <SpotlightCard key={w._id}>
                <div className="flex-between" style={{ marginBottom: '0.45rem' }}>
                  <span className="tag">{w.category}</span>
                  <span className="muted mono" style={{ fontSize: '0.76rem' }}>
                    {new Date(w.date).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="section-title">{w.title}</h3>
                <p className="muted" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  {w.durationMinutes} min • {w.caloriesBurned} kcal • {w.exercises?.length || 0}{' '}
                  {(w.exercises?.length || 0) === 1 ? 'exercise' : 'exercises'}
                </p>
              </SpotlightCard>
            ))}

          {scope === 'nutrition' &&
            results.map((n) => (
              <SpotlightCard key={n._id}>
                <div className="flex-between" style={{ marginBottom: '0.45rem' }}>
                  <span className="tag tag-violet">{n.mealType}</span>
                  <span className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                    {n.calories} kcal
                  </span>
                </div>
                <h3 className="section-title">{n.foodName}</h3>
                <p className="muted" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  {n.quantity} • P {n.protein}g / C {n.carbs}g / F {n.fat}g
                </p>
              </SpotlightCard>
            ))}

          {scope === 'users' &&
            results.map((u) => (
              <SpotlightCard key={u._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div className="flex-row">
                  <div className="avatar">
                    {u.profilePicture ? <img src={u.profilePicture} alt={u.name} /> : u.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{u.name}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>
                      @{u.username}
                    </div>
                  </div>
                </div>
                <p className="muted" style={{ fontSize: '0.82rem' }}>
                  {u.bio || `Goal: ${u.fitnessGoal || 'Stay Fit'}`}
                </p>
                <div className="flex-between" style={{ marginTop: 'auto' }}>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>
                    {u.workoutCount} workouts • {u.followersCount} followers
                  </span>
                  <button
                    className={`btn btn-sm ${u.isFollowing ? '' : 'btn-primary'}`}
                    onClick={() => toggleFollow(u._id)}
                  >
                    {u.isFollowing ? (
                      <>
                        <UserCheck size={14} /> Following
                      </>
                    ) : (
                      <>
                        <UserPlus size={14} /> Follow
                      </>
                    )}
                  </button>
                </div>
              </SpotlightCard>
            ))}
        </div>
      )}
    </>
  );
}
