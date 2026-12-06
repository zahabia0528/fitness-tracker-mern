import React, { useState } from 'react';
import { KeyRound, Save, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    age: user?.age || '',
    heightCm: user?.heightCm || '',
    gender: user?.gender || 'prefer_not_to_say',
    fitnessGoal: user?.fitnessGoal || 'Stay Fit & Active',
    profilePicture: user?.profilePicture || '',
  });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      setError('Image must be under 300KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, profilePicture: reader.result }));
    reader.readAsDataURL(file);
  }

  async function saveProfile(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const res = await apiRequest('/users/profile', { method: 'PUT', body: form });
      setUser(res.user);
      setMsg('Profile updated successfully!');
    } catch (err) {
      setError(err.message);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const res = await apiRequest('/auth/password', { method: 'PUT', body: pwd });
      setMsg(res.message);
      setPwd({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <div>
        <h1 className="page-title">
          <BlurText text="User Profile" />
        </h1>
        <p className="muted">Manage your personal details, avatar, fitness goal, and account password.</p>
      </div>

      {msg && <div className="alert-box alert-success">{msg}</div>}
      {error && <div className="alert-box alert-error">{error}</div>}

      <div className="grid-2">
        <SpotlightCard>
          <div className="flex-row" style={{ marginBottom: '1.25rem' }}>
            <div className="avatar avatar-lg">
              {form.profilePicture ? <img src={form.profilePicture} alt={form.name} /> : initials}
            </div>
            <div>
              <h2 className="section-title">{user?.name}</h2>
              <div className="muted">@{user?.username} • {user?.email}</div>
              <div className="flex-row" style={{ marginTop: '0.45rem' }}>
                <span className="tag">{(user?.followers || []).length} Followers</span>
                <span className="tag tag-violet">{(user?.following || []).length} Following</span>
              </div>
            </div>
          </div>

          <form onSubmit={saveProfile} className="form-grid">
            <div className="field full">
              <label>Full Name</label>
              <input
                className="input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="field full">
              <label>Profile Picture (URL or Upload under 300KB)</label>
              <div className="flex-row">
                <input
                  className="input"
                  style={{ flex: 1 }}
                  placeholder="https://..."
                  value={form.profilePicture.startsWith('data:') ? 'Custom image uploaded' : form.profilePicture}
                  onChange={(e) => setForm({ ...form, profilePicture: e.target.value })}
                />
                <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Upload
                  <input type="file" accept="image/*" onChange={handleFile} hidden />
                </label>
                {form.profilePicture && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => setForm({ ...form, profilePicture: '' })}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="field">
              <label>Age</label>
              <input
                type="number"
                min="10"
                max="120"
                className="input"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Height (cm)</label>
              <input
                type="number"
                min="50"
                max="260"
                className="input"
                value={form.heightCm}
                onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Gender</label>
              <select
                className="select"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>

            <div className="field">
              <label>Fitness Goal</label>
              <input
                className="input"
                value={form.fitnessGoal}
                onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
              />
            </div>

            <div className="field full">
              <label>Bio</label>
              <textarea
                className="textarea"
                placeholder="Share a quick note about your training focus..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>

            <div className="field full">
              <button type="submit" className="btn btn-primary">
                <Save size={15} /> Save Profile
              </button>
            </div>
          </form>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)" style={{ alignSelf: 'start' }}>
          <h2 className="section-title" style={{ marginBottom: '0.35rem' }}>
            <KeyRound size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Security &amp; Password
          </h2>
          <p className="muted" style={{ marginBottom: '1rem', fontSize: '0.84rem' }}>
            Passwords are encrypted with bcrypt before storage. Update your password anytime.
          </p>

          <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div className="field">
              <label>Current Password</label>
              <input
                type="password"
                required
                className="input"
                value={pwd.currentPassword}
                onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
              />
            </div>
            <div className="field">
              <label>New Password (min 6 characters)</label>
              <input
                type="password"
                required
                minLength={6}
                className="input"
                value={pwd.newPassword}
                onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Update Password
            </button>
          </form>
        </SpotlightCard>
      </div>
    </>
  );
}
