import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Bell, CheckCheck, Clock, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../utils/api';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';

export default function Alerts() {
  const outlet = useOutletContext();
  const [notifications, setNotifications] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [form, setForm] = useState({ title: '', type: 'workout', time: '07:30', frequency: 'daily', notes: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function loadAll() {
    try {
      const [notifs, rems] = await Promise.all([apiRequest('/notifications'), apiRequest('/reminders')]);
      setNotifications(notifs);
      setReminders(rems);
      outlet?.refreshUnread?.();
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function addReminder(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      await apiRequest('/reminders', { method: 'POST', body: form });
      setForm({ title: '', type: 'workout', time: '07:30', frequency: 'daily', notes: '' });
      setMsg('Reminder scheduled!');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleReminder(rem) {
    try {
      await apiRequest(`/reminders/${rem._id}`, { method: 'PUT', body: { active: !rem.active } });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteReminder(id) {
    try {
      await apiRequest(`/reminders/${id}`, { method: 'DELETE' });
      setReminders((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function markAllRead() {
    await apiRequest('/notifications/read-all', { method: 'PUT' });
    loadAll();
  }

  async function markOneRead(id) {
    await apiRequest(`/notifications/${id}/read`, { method: 'PUT' });
    loadAll();
  }

  async function deleteNotif(id) {
    await apiRequest(`/notifications/${id}`, { method: 'DELETE' });
    loadAll();
  }

  return (
    <>
      <div>
        <h1 className="page-title">
          <BlurText text="Alerts, Reminders & Inbox" />
        </h1>
        <p className="muted">Schedule workout/meal reminders and track milestone notifications.</p>
      </div>

      {msg && <div className="alert-box alert-success">{msg}</div>}
      {error && <div className="alert-box alert-error">{error}</div>}

      <div className="grid-2">
        {/* Reminders Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <SpotlightCard>
            <h2 className="section-title" style={{ marginBottom: '0.85rem' }}>
              Create Reminder / Alert
            </h2>
            <form onSubmit={addReminder} className="form-grid">
              <div className="field full">
                <label>Reminder Title</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Morning Strength Session or Post-Workout Protein"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Category</label>
                <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="workout">Workout</option>
                  <option value="meal">Meal Time</option>
                  <option value="goal">Fitness Goal</option>
                </select>
              </div>

              <div className="field">
                <label>Time</label>
                <input
                  type="time"
                  className="input"
                  required
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                />
              </div>

              <div className="field full">
                <label>Frequency</label>
                <select
                  className="select"
                  value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                >
                  <option value="daily">Daily</option>
                  <option value="weekdays">Weekdays (Mon–Fri)</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>

              <div className="field full">
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <Plus size={15} /> Add Reminder
                </button>
              </div>
            </form>
          </SpotlightCard>

          <SpotlightCard>
            <h2 className="section-title" style={{ marginBottom: '0.8rem' }}>
              Your Scheduled Reminders ({reminders.length})
            </h2>
            {reminders.length === 0 ? (
              <p className="muted">No reminders set yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {reminders.map((r) => (
                  <div key={r._id} className="animated-list-item" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
                    <div>
                      <div style={{ fontWeight: 700, opacity: r.active ? 1 : 0.5 }}>{r.title}</div>
                      <div className="muted" style={{ fontSize: '0.78rem' }}>
                        <Clock size={12} style={{ verticalAlign: 'middle' }} /> {r.time} • {r.frequency} • {r.type}
                      </div>
                    </div>
                    <div className="flex-row" style={{ gap: '0.4rem' }}>
                      <button
                        className={`btn btn-sm ${r.active ? 'btn-primary' : ''}`}
                        onClick={() => toggleReminder(r)}
                      >
                        {r.active ? 'Active' : 'Paused'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => deleteReminder(r._id)} aria-label="Delete">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SpotlightCard>
        </div>

        {/* Notifications Column */}
        <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)">
          <div className="flex-between" style={{ marginBottom: '0.9rem' }}>
            <h2 className="section-title">
              <Bell size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Activity Notifications
            </h2>
            {notifications.some((n) => !n.read) && (
              <button className="btn btn-sm" onClick={markAllRead}>
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="muted">You&apos;re all caught up!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {notifications.map((n) => (
                <div
                  key={n._id}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 12,
                    background: 'var(--bg-elevated)',
                    border: `1px solid ${n.read ? 'var(--border)' : 'var(--accent)'}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '0.7rem',
                  }}
                >
                  <div>
                    <div className="flex-row" style={{ gap: '0.45rem', marginBottom: '0.2rem' }}>
                      <span className="tag">{n.type}</span>
                      {!n.read && <span className="tag tag-violet">New</span>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{n.title}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>{n.message}</div>
                    <div className="muted" style={{ fontSize: '0.72rem', marginTop: '0.25rem' }}>
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex-row" style={{ alignItems: 'flex-start', gap: '0.35rem' }}>
                    {!n.read && (
                      <button className="btn btn-sm" onClick={() => markOneRead(n._id)}>
                        Read
                      </button>
                    )}
                    <button className="btn btn-sm btn-danger" onClick={() => deleteNotif(n._id)} aria-label="Delete">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>
    </>
  );
}
